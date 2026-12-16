/*
 * @author wst1911 网格员核实模块
 */
package com.hn.it.envsys.web.grid;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.hn.it.envsys.entity.ApiFeedback;
import com.hn.it.envsys.entity.GridMember;
import com.hn.it.envsys.entity.Statistics;
import com.hn.it.envsys.service.ApiFeedbackService;
import com.hn.it.envsys.service.AqiService;
import com.hn.it.envsys.service.GridMemberService;
import com.hn.it.envsys.service.StatisticsService;
import com.hn.it.envsys.util.JwtUtil;
import com.hn.it.envsys.util.R;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

//网格员端：登录（gm_code登录编码）、查看待核实举报、核实填写监测数据（自动算等级）、分页查询
//待核实的范围：未指派的(state=0) + 指派给自己的(state=1且gm_id是自己)
//身份一律取自 token（拦截器放进 request 的 loginUser，格式 gm:网格员id），前端传的 gmId 一律忽略
@RestController
@RequestMapping("/grid")
@CrossOrigin
public class GridController {

    @Autowired
    private GridMemberService gridMemberService;
    @Autowired
    private ApiFeedbackService apiFeedbackService;
    @Autowired
    private StatisticsService statisticsService;
    @Autowired
    private AqiService aqiService;
    @Autowired
    private JwtUtil jwtUtil;
    @Autowired
    private PasswordEncoder passwordEncoder;

    //从 token 里的 "gm:网格员id" 解析出当前登录网格员id
    private int currentGmId(String loginUser){
        return Integer.parseInt(loginUser.substring(loginUser.indexOf(":") + 1));
    }

    //网格员登录：用登录编码 gm_code
    @PostMapping("/login")
    public R login(@RequestBody GridMember gm){
        try {
            QueryWrapper<GridMember> qw = new QueryWrapper<>();
            qw.eq("gm_code", gm.getGmCode());
            GridMember m = gridMemberService.getOne(qw);
            if(m == null || gm.getPassword() == null
                    || !passwordEncoder.matches(gm.getPassword(), m.getPassword()))
                return new R(5000, "编码或密码错误", null);

            String token = jwtUtil.generateToken("gm:" + m.getGmId());
            Map<String,Object> data = new HashMap<>();
            data.put("token", token);
            data.put("gmId", m.getGmId());
            data.put("gmName", m.getGmName());
            return new R(2000, "登录成功", data);
        }catch(Exception ex){
            ex.printStackTrace();
            return new R(5000, "登录失败，请稍后重试", null);
        }
    }

    //待核实的举报：未指派的(state=0)所有人可见 + 指派给自己的(state=1)
    @GetMapping("/feedback/pending")
    public R pendingFeedbacks(@RequestAttribute("loginUser") String loginUser){
        int gmId = currentGmId(loginUser);
        QueryWrapper<ApiFeedback> qw = new QueryWrapper<>();
        qw.nested(n -> n.eq("state", 0).and(a -> a.eq("gm_id", 0).or().eq("gm_id", gmId)))
          .or(o -> o.eq("state", 1).eq("gm_id", gmId))
          .orderByDesc("af_id");
        List<ApiFeedback> list = apiFeedbackService.list(qw);
        return new R(2000, "查询成功", list);
    }

    //核实举报并填写监测数据：等级由字典表自动计算，同时把举报状态改成已确认(state=2)
    @PostMapping("/statistics/add")
    public R addStatistics(@RequestBody Map<String,Object> map,
                           @RequestAttribute("loginUser") String loginUser){
        try {
            int gmId = currentGmId(loginUser);
            int afId = Integer.parseInt(map.get("afId").toString());
            int so2Value = Integer.parseInt(map.get("so2Value").toString());
            int coValue = Integer.parseInt(map.get("coValue").toString());
            int spmValue = Integer.parseInt(map.get("spmValue").toString());

            ApiFeedback f = apiFeedbackService.getById(afId);
            if(f == null)
                return new R(4000, "无此举报", null);
            if(f.getState() == 2)
                return new R(4003, "该举报已被核实过了", null);

            //计算三项等级和综合等级
            Map<String,Object> levels = aqiService.calcLevels(so2Value, coValue, spmValue);

            Statistics st = new Statistics();
            st.setProvinceId(f.getProvinceId());
            st.setCityId(f.getCityId());
            st.setAddress(f.getAddress());
            st.setSo2Value(so2Value);
            st.setSo2Level((Integer) levels.get("so2Level"));
            st.setCoValue(coValue);
            st.setCoLevel((Integer) levels.get("coLevel"));
            st.setSpmValue(spmValue);
            st.setSpmLevel((Integer) levels.get("spmLevel"));
            st.setAqiId((Integer) levels.get("aqiId"));
            st.setConfirmDate(new SimpleDateFormat("yyyy-MM-dd").format(new Date()));
            st.setConfirmTime(new SimpleDateFormat("HH:mm:ss").format(new Date()));
            st.setGmId(gmId);
            st.setFdId(f.getTelId());
            st.setInformation(f.getInformation());
            statisticsService.save(st);

            //举报状态改成已确认
            f.setState(2);
            apiFeedbackService.updateById(f);

            return new R(2000, "核实数据提交成功", st);
        }catch(Exception ex){
            ex.printStackTrace();
            return new R(5000, "提交失败，请检查填写的数值", null);
        }
    }

    //监测数据分页查询：可按市筛选
    @GetMapping("/statistics/page")
    public R statisticsPage(int page, int size, Integer cityId){
        Page<Statistics> p = new Page<>(page, size);
        QueryWrapper<Statistics> qw = new QueryWrapper<>();
        if(cityId != null)
            qw.eq("city_id", cityId);
        qw.orderByDesc("id");
        statisticsService.page(p, qw);
        return new R(2000, "查询成功", p);
    }

    //删除监测数据：只能删自己填写的（归属以token身份为准）
    @PostMapping("/statistics/del")
    public R delStatistics(@RequestBody Map<String,Object> map,
                           @RequestAttribute("loginUser") String loginUser){
        try {
            int sid = Integer.parseInt(map.get("id").toString());
            int gmId = currentGmId(loginUser);
            Statistics st = statisticsService.getById(sid);
            if(st == null)
                return new R(4000, "无此数据", null);
            if(st.getGmId() != gmId)
                return new R(4003, "你无权删除他人数据", null);

            statisticsService.removeById(sid);
            return new R(2000, "删除成功", null);
        }catch(Exception ex){
            ex.printStackTrace();
            return new R(5000, "删除失败，请稍后重试", null);
        }
    }
}
