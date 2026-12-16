package com.hn.it.envsys.web.admin;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.hn.it.envsys.entity.Admin;
import com.hn.it.envsys.entity.ApiFeedback;
import com.hn.it.envsys.entity.GridMember;
import com.hn.it.envsys.entity.Statistics;
import com.hn.it.envsys.service.AdminService;
import com.hn.it.envsys.service.ApiFeedbackService;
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

//管理员端：登录（admin_code登录编码）、网格员管理、举报分页（含状态筛选、模糊查询与statusText）、
//指派网格员（state 0未指派→1已指派，核实后变2已确认）、监测数据分页
//本模块接口只允许管理员角色访问，由 JwtInterceptor 按 /admin/** 前缀统一校验
@RestController
@RequestMapping("/admin")
@CrossOrigin
public class AdminController {

    @Autowired
    private AdminService adminService;
    @Autowired
    private GridMemberService gridMemberService;
    @Autowired
    private ApiFeedbackService apiFeedbackService;
    @Autowired
    private StatisticsService statisticsService;
    @Autowired
    private JwtUtil jwtUtil;
    @Autowired
    private PasswordEncoder passwordEncoder;

    //管理员登录：用登录编码 admin_code
    @PostMapping("/login")
    public R login(@RequestBody Admin admin){
        try {
            QueryWrapper<Admin> qw = new QueryWrapper<>();
            qw.eq("admin_code", admin.getAdminCode());
            Admin a = adminService.getOne(qw);
            if(a == null || admin.getPassword() == null
                    || !passwordEncoder.matches(admin.getPassword(), a.getPassword()))
                return new R(5000, "编码或密码错误", null);

            String token = jwtUtil.generateToken("admin:" + a.getAdminId());
            Map<String,Object> data = new HashMap<>();
            data.put("token", token);
            data.put("adminName", a.getAdminCode());
            return new R(2000, "登录成功", data);
        }catch(Exception ex){
            ex.printStackTrace();
            return new R(5000, "登录失败，请稍后重试", null);
        }
    }

    //网格员列表
    @GetMapping("/member/list")
    public R memberList(){
        List<GridMember> list = gridMemberService.list();
        return new R(2000, "查询成功", list);
    }

    //按省份（可选城市）查询可指派的网格员。state 定义见数据字典：
    //0 可工作状态 / 1 临时抽调 / 2 休假 / 3 其它 —— 只有 state=0 的人才能被指派
    @GetMapping("/member/byProvince")
    public R memberByProvince(@RequestParam(value = "provinceId", required = false) Integer provinceId,
                              @RequestParam(value = "cityId", required = false) Integer cityId){
        QueryWrapper<GridMember> qw = new QueryWrapper<>();
        if(provinceId != null && provinceId > 0)
            qw.eq("province_id", provinceId);
        if(cityId != null && cityId > 0)
            qw.eq("city_id", cityId);
        qw.eq("state", 0);
        qw.orderByAsc("gm_id");
        return new R(2000, "查询成功", gridMemberService.list(qw));
    }

    //手册方法名对齐：listGridMemberByProvinceId（根据省市查询可工作状态的网格员）
    @GetMapping("/listGridMemberByProvinceId")
    public R listGridMemberByProvinceId(@RequestParam(value = "provinceId", required = false) Integer provinceId,
                                        @RequestParam(value = "cityId", required = false) Integer cityId){
        return memberByProvince(provinceId, cityId);
    }

    //新增网格员：登录编码不能重复，必填项校验
    @PostMapping("/member/add")
    public R memberAdd(@RequestBody GridMember gm){
        try {
            if(gm.getGmCode() == null || gm.getGmCode().trim().isEmpty()
                    || gm.getGmName() == null || gm.getGmName().trim().isEmpty()
                    || gm.getPassword() == null || gm.getPassword().trim().isEmpty())
                return new R(5000, "姓名、登录编码、密码不能为空", null);

            QueryWrapper<GridMember> qw = new QueryWrapper<>();
            qw.eq("gm_code", gm.getGmCode());
            GridMember m = gridMemberService.getOne(qw);
            if(m != null)
                return new R(5000, "该登录编码已存在", null);

            gm.setPassword(passwordEncoder.encode(gm.getPassword()));
            gridMemberService.save(gm);
            return new R(2000, "添加成功", gm);
        }catch(Exception ex){
            ex.printStackTrace();
            return new R(5000, "添加失败，请检查填写内容", null);
        }
    }

    //编辑网格员：姓名、联系电话、所属省市、备注、工作状态
    @PostMapping("/member/update")
    public R memberUpdate(@RequestBody GridMember gm){
        try {
            GridMember old = gridMemberService.getById(gm.getGmId());
            if(old == null)
                return new R(4000, "无此网格员", null);
            if(gm.getGmName() == null || gm.getGmName().trim().isEmpty())
                return new R(5000, "姓名不能为空", null);

            //登录编码唯一性：改成了别人的编码要拦住
            if(gm.getGmCode() != null && !gm.getGmCode().trim().isEmpty()
                    && !gm.getGmCode().equals(old.getGmCode())){
                QueryWrapper<GridMember> qw = new QueryWrapper<>();
                qw.eq("gm_code", gm.getGmCode()).ne("gm_id", gm.getGmId());
                if(gridMemberService.getOne(qw) != null)
                    return new R(5000, "该登录编码已存在", null);
                old.setGmCode(gm.getGmCode());
            }
            old.setGmName(gm.getGmName());
            if(gm.getTel() != null)      old.setTel(gm.getTel());
            if(gm.getProvinceId() > 0)   old.setProvinceId(gm.getProvinceId());
            if(gm.getCityId() > 0)       old.setCityId(gm.getCityId());
            if(gm.getRemarks() != null)  old.setRemarks(gm.getRemarks());
            //密码留空表示不修改
            if(gm.getPassword() != null && !gm.getPassword().trim().isEmpty())
                old.setPassword(passwordEncoder.encode(gm.getPassword()));
            old.setState(gm.getState());

            gridMemberService.updateById(old);
            return new R(2000, "修改成功", old);
        }catch(Exception ex){
            ex.printStackTrace();
            return new R(5000, "修改失败，请检查填写内容", null);
        }
    }

    //切换网格员状态：0 可工作 / 1 临时抽调 / 2 休假 / 3 其它
    @PostMapping("/member/state")
    public R memberState(@RequestBody Map<String,Object> map){
        try {
            int gmId = Integer.parseInt(map.get("gmId").toString());
            int state = Integer.parseInt(map.get("state").toString());
            if(state < 0 || state > 3)
                return new R(5000, "状态取值不合法", null);
            GridMember m = gridMemberService.getById(gmId);
            if(m == null)
                return new R(4000, "无此网格员", null);
            m.setState(state);
            gridMemberService.updateById(m);
            return new R(2000, "已设为「" + stateText(state) + "」", m);
        }catch(Exception ex){
            ex.printStackTrace();
            return new R(5000, "操作失败，请稍后重试", null);
        }
    }

    //状态码转文字（与数据字典一致）
    private String stateText(int state){
        switch (state){
            case 0: return "可工作状态";
            case 1: return "临时抽调";
            case 2: return "休假";
            default: return "其它";
        }
    }

    //删除网格员
    @PostMapping("/member/del")
    public R memberDel(@RequestBody Map<String,Object> map){
        try {
            int gmId = Integer.parseInt(map.get("gmId").toString());
            if(!gridMemberService.removeById(gmId))
                return new R(4000, "无此网格员", null);
            return new R(2000, "删除成功", null);
        }catch(Exception ex){
            ex.printStackTrace();
            return new R(5000, "删除失败，请稍后重试", null);
        }
    }

    //举报分页：status=all全部 / unassigned未指派(state=0) / assigned已指派待核实(state=1) / done已确认(state=2)
    //keyword 模糊查询：匹配举报地址 / 反馈人电话；每条记录附带 statusText 状态文字
    @GetMapping("/feedback/page")
    public R feedbackPage(int page, int size,
                          @RequestParam(value = "status", defaultValue = "all") String status,
                          @RequestParam(value = "keyword", required = false) String keyword){
        Page<ApiFeedback> p = new Page<>(page, size);
        QueryWrapper<ApiFeedback> qw = new QueryWrapper<>();
        if("unassigned".equals(status)){
            qw.eq("state", 0);
        }else if("assigned".equals(status)){
            qw.eq("state", 1);
        }else if("done".equals(status)){
            qw.eq("state", 2);
        }
        if(keyword != null && !keyword.trim().isEmpty()){
            final String k = keyword.trim();
            //aqi_feedback 的电话字段是 tel_id（statistics 表里才叫 fd_id）
            qw.and(w -> w.like("address", k).or().like("tel_id", k).or().like("information", k));
        }
        qw.orderByDesc("af_id");
        apiFeedbackService.page(p, qw);
        //给每条举报填状态文字：0未指派 / 1已指派待核实 / 2已核实
        for (ApiFeedback f : p.getRecords()) {
            fillStatusText(f);
        }
        return new R(2000, "查询成功", p);
    }

    //给举报补上状态文字：0未指派 / 1已指派待核实 / 2已核实
    private void fillStatusText(ApiFeedback f){
        if (f.getState() == 0) {
            f.setStatusText("未指派");
        } else if (f.getState() == 1) {
            f.setStatusText("已指派待核实");
        } else {
            f.setStatusText("已核实");
        }
    }

    //举报详情：附带网格员提交的核实数据（已核实时才有）
    @GetMapping("/feedback/detail")
    public R feedbackDetail(int afId){
        ApiFeedback f = apiFeedbackService.getById(afId);
        if(f == null)
            return new R(4000, "无此数据", null);
        fillStatusText(f);

        Map<String,Object> data = new HashMap<>();
        data.put("feedback", f);
        //statistics 表按「反馈人电话 + 举报地址」关联出核实结果
        QueryWrapper<Statistics> qw = new QueryWrapper<>();
        qw.eq("fd_id", f.getTelId()).eq("address", f.getAddress()).orderByDesc("id").last("limit 1");
        data.put("statistics", statisticsService.getOne(qw));
        return new R(2000, "查询成功", data);
    }

    //手册接口名对齐：getAqiFeedbackById 与 /feedback/detail 等价
    @GetMapping("/getAqiFeedbackById")
    public R getAqiFeedbackById(int afId){
        return feedbackDetail(afId);
    }

    //指派网格员：填写 gm_id、指派日期时间，state 从未指派改为已指派
    @PostMapping("/feedback/assign")
    public R assign(@RequestBody Map<String,Object> map){
        try {
            int afId = Integer.parseInt(map.get("afId").toString());
            int gmId = Integer.parseInt(map.get("gmId").toString());
            ApiFeedback f = apiFeedbackService.getById(afId);
            if(f == null)
                return new R(4000, "无此数据", null);
            if(f.getState() == 2)
                return new R(4003, "该举报已核实，不能再指派", null);
            if(gridMemberService.getById(gmId) == null)
                return new R(4000, "无此网格员", null);

            f.setGmId(gmId);
            f.setAssignDate(new SimpleDateFormat("yyyy-MM-dd").format(new Date()));
            f.setAssignTime(new SimpleDateFormat("HH:mm:ss").format(new Date()));
            f.setState(1);
            apiFeedbackService.updateById(f);
            return new R(2000, "指派成功", f);
        }catch(Exception ex){
            ex.printStackTrace();
            return new R(5000, "指派失败，请稍后重试", null);
        }
    }

    //监测数据分页：keyword 模糊查询匹配举报/确认地址、反馈人电话
    @GetMapping("/statistics/page")
    public R statisticsPage(int page, int size,
                            @RequestParam(value = "keyword", required = false) String keyword){
        Page<Statistics> p = new Page<>(page, size);
        QueryWrapper<Statistics> qw = new QueryWrapper<>();
        if(keyword != null && !keyword.trim().isEmpty()){
            final String k = keyword.trim();
            qw.and(w -> w.like("address", k).or().like("fd_id", k).or().like("information", k));
        }
        qw.orderByDesc("id");
        statisticsService.page(p, qw);
        return new R(2000, "查询成功", p);
    }

    //删除监测数据
    @PostMapping("/statistics/del")
    public R statisticsDel(@RequestBody Map<String,Object> map){
        try {
            int sid = Integer.parseInt(map.get("id").toString());
            if(!statisticsService.removeById(sid))
                return new R(4000, "无此数据", null);
            return new R(2000, "删除成功", null);
        }catch(Exception ex){
            ex.printStackTrace();
            return new R(5000, "删除失败，请稍后重试", null);
        }
    }
}
