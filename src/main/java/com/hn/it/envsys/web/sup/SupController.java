/*
 * @author Qzq6666 公众监督模块
 */
package com.hn.it.envsys.web.sup;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.hn.it.envsys.entity.ApiFeedback;
import com.hn.it.envsys.entity.Statistics;
import com.hn.it.envsys.entity.Supervisor;
import com.hn.it.envsys.service.ApiFeedbackService;
import com.hn.it.envsys.service.StatisticsService;
import com.hn.it.envsys.service.SupervisorService;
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

//公众端：注册、登录（签发JWT）、举报污染、我的举报、删除我的举报
//supervisor 表的手机号 tel_id 就是监督员编号（主键）
//身份一律取自 token（拦截器放进 request 的 loginUser，格式 sup:手机号），前端传的身份参数一律忽略
@RestController
@RequestMapping("/sup")
@CrossOrigin
public class SupController {

    @Autowired
    private SupervisorService supervisorService;
    @Autowired
    private ApiFeedbackService apiFeedbackService;
    @Autowired
    private StatisticsService statisticsService;
    @Autowired
    private JwtUtil jwtUtil;
    @Autowired
    private PasswordEncoder passwordEncoder;

    //从 token 里的 "sup:手机号" 解析出当前登录手机号
    private String currentTelId(String loginUser){
        return loginUser.substring(loginUser.indexOf(":") + 1);
    }

    //公众监督员注册：手机号就是编号，不能重复
    @PostMapping("/register")
    public R register(@RequestBody Supervisor supervisor){
        try {
            if(supervisor.getTelId() == null || supervisor.getTelId().trim().isEmpty()
                    || supervisor.getPassword() == null || supervisor.getPassword().trim().isEmpty())
                return new R(5000, "手机号和密码不能为空", null);

            Supervisor s = supervisorService.getById(supervisor.getTelId());
            if(s != null)
                return new R(5000, "该手机号已注册", null);

            supervisor.setPassword(passwordEncoder.encode(supervisor.getPassword()));
            supervisorService.save(supervisor);
            return new R(2000, "注册成功", supervisor);
        }catch(Exception ex){
            ex.printStackTrace();
            return new R(5000, "注册失败，请检查填写内容", null);
        }
    }

    //公众监督员登录：成功后签发JWT
    @PostMapping("/login")
    public R login(@RequestBody Supervisor supervisor){
        try {
            Supervisor s = supervisorService.getById(supervisor.getTelId());
            if(s == null || supervisor.getPassword() == null
                    || !passwordEncoder.matches(supervisor.getPassword(), s.getPassword()))
                return new R(5000, "手机号或密码错误", null);

            String token = jwtUtil.generateToken("sup:" + s.getTelId());
            Map<String,Object> data = new HashMap<>();
            data.put("token", token);
            data.put("telId", s.getTelId());
            data.put("realName", s.getRealName());
            return new R(2000, "登录成功", data);
        }catch(Exception ex){
            ex.printStackTrace();
            return new R(5000, "登录失败，请稍后重试", null);
        }
    }

    //举报污染：反馈人取当前登录人，日期时间由服务端生成，状态固定为未指派
    @PostMapping("/feedback/add")
    public R addFeedback(@RequestBody ApiFeedback feedback,
                         @RequestAttribute("loginUser") String loginUser){
        try {
            if(feedback.getCityId() == 0 || feedback.getAddress() == null || feedback.getAddress().trim().isEmpty()
                    || feedback.getInformation() == null || feedback.getInformation().trim().isEmpty())
                return new R(5000, "请把举报信息填写完整", null);

            feedback.setTelId(currentTelId(loginUser));
            feedback.setAfDate(new SimpleDateFormat("yyyy-MM-dd").format(new Date()));
            feedback.setAfTime(new SimpleDateFormat("HH:mm:ss").format(new Date()));
            feedback.setGmId(0);
            feedback.setState(0);
            apiFeedbackService.save(feedback);
            return new R(2000, "举报成功，等待网格员核实", feedback);
        }catch(Exception ex){
            ex.printStackTrace();
            return new R(5000, "举报提交失败，请检查填写内容", null);
        }
    }

    //我的举报列表：只返回当前登录人的举报
    @GetMapping("/feedback/list")
    public R myFeedbacks(@RequestAttribute("loginUser") String loginUser){
        QueryWrapper<ApiFeedback> qw = new QueryWrapper<>();
        qw.eq("tel_id", currentTelId(loginUser)).orderByDesc("af_id");
        List<ApiFeedback> list = apiFeedbackService.list(qw);
        return new R(2000, "查询成功", list);
    }

    //举报详情：只能看自己的，并附带网格员的核实结果（已核实时才有）
    @GetMapping("/feedback/detail")
    public R feedbackDetail(int afId, @RequestAttribute("loginUser") String loginUser){
        ApiFeedback f = apiFeedbackService.getById(afId);
        if(f == null)
            return new R(4000, "无此数据", null);
        if(!f.getTelId().equals(currentTelId(loginUser)))
            return new R(4003, "你无权查看他人数据", null);
        //补上状态文字，前端可直接显示
        if (f.getState() == 0) {
            f.setStatusText("未指派");
        } else if (f.getState() == 1) {
            f.setStatusText("已指派待核实");
        } else {
            f.setStatusText("已核实");
        }

        Map<String,Object> data = new HashMap<>();
        data.put("feedback", f);
        //statistics 表按「反馈人电话 + 举报地址」关联出核实结果
        QueryWrapper<Statistics> qw = new QueryWrapper<>();
        qw.eq("fd_id", f.getTelId()).eq("address", f.getAddress()).orderByDesc("id").last("limit 1");
        data.put("statistics", statisticsService.getOne(qw));
        return new R(2000, "查询成功", data);
    }

    //删除我的举报：只能删自己的（归属以token身份为准）
    @PostMapping("/feedback/del")
    public R delFeedback(@RequestBody Map<String,Object> map,
                         @RequestAttribute("loginUser") String loginUser){
        try {
            int afId = Integer.parseInt(map.get("afId").toString());
            ApiFeedback f = apiFeedbackService.getById(afId);
            if(f == null)
                return new R(4000, "无此数据", null);
            if(!f.getTelId().equals(currentTelId(loginUser)))
                return new R(4003, "你无权删除他人数据", null);

            apiFeedbackService.removeById(afId);
            return new R(2000, "删除成功", null);
        }catch(Exception ex){
            ex.printStackTrace();
            return new R(5000, "删除失败，请稍后重试", null);
        }
    }
}
