/*
 * @author frankandocean 决策者大屏与统计模块
 */
package com.hn.it.envsys.web.statistics;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.hn.it.envsys.entity.Statistics;
import com.hn.it.envsys.service.GridCityService;
import com.hn.it.envsys.service.GridProvinceService;
import com.hn.it.envsys.service.StatisticsService;
import com.hn.it.envsys.util.R;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

//决策者端(NEPV)大屏与管理端统计页共用的汇总接口
//本模块只提供只读的汇总数据，已在 WebConfig 中放行，无需登录
@RestController
@RequestMapping("/statistics")
@CrossOrigin
public class StatisticsController {

    //全国省级行政区总数（23 省 + 5 自治区 + 4 直辖市 + 2 特别行政区）
    private static final int PROVINCE_TOTAL = 34;
    //全国大城市总数（城区人口百万以上口径），用于计算大城市网格覆盖率
    private static final int BIG_CITY_TOTAL = 106;

    @Autowired
    private StatisticsService statisticsService;
    @Autowired
    private GridProvinceService gridProvinceService;
    @Autowired
    private GridCityService gridCityService;

    //① 省分组超标累计：各省 SO2 / CO / SPM 超标条数（大屏右侧三个柱状图）
    @GetMapping("/listProvinceItemTotalStatis")
    public R listProvinceItemTotalStatis(){
        return new R(2000, "查询成功", statisticsService.provinceItemTotal());
    }

    //② AQI 等级分布（大屏中间的饼图）
    @GetMapping("/listAqiDistributeTotalStatis")
    public R listAqiDistributeTotalStatis(){
        return new R(2000, "查询成功", statisticsService.aqiDistributeTotal());
    }

    //③ 近 12 个月超标趋势（大屏左下折线图）
    @GetMapping("/listAqiTrendTotalStatis")
    public R listAqiTrendTotalStatis(){
        List<Map<String,Object>> all = statisticsService.aqiTrendTotal();
        if(all.size() > 12){
            all = all.subList(all.size() - 12, all.size());
        }
        return new R(2000, "查询成功", all);
    }

    //④ 确认 AQI 数据总数（大屏底部数字卡）
    @GetMapping("/getAqiCount")
    public R getAqiCount(){
        return new R(2000, "查询成功", statisticsService.count());
    }

    //⑤ AQI 良好数据数量（大屏底部数字卡，1 优 / 2 良 都算良好）
    @GetMapping("/getAqiGoodCount")
    public R getAqiGoodCount(){
        QueryWrapper<Statistics> qw = new QueryWrapper<>();
        qw.le("aqi_id", 2);
        return new R(2000, "查询成功", statisticsService.count(qw));
    }

    //⑥ 省网格全国覆盖率（大屏左上仪表盘）
    @GetMapping("/getProvinceCoverage")
    public R getProvinceCoverage(){
        long covered = gridProvinceService.count();
        return new R(2000, "查询成功", coverage(covered, PROVINCE_TOTAL));
    }

    //⑦ 大城市网格全国覆盖率（大屏左上仪表盘）
    @GetMapping("/getCityCoverage")
    public R getCityCoverage(){
        long covered = gridCityService.count();
        return new R(2000, "查询成功", coverage(covered, BIG_CITY_TOTAL));
    }

    //⑧ 根据主键查询确认 AQI 数据（管理端"确认AQI数据详情"页）
    @GetMapping("/getStatisticsById")
    public R getStatisticsById(int id){
        Statistics st = statisticsService.getById(id);
        if(st == null)
            return new R(4000, "无此数据", null);
        return new R(2000, "查询成功", st);
    }

    //覆盖率 = 已覆盖数 / 全国总数，返回带百分号的字符串
    private String coverage(long covered, int total){
        if(total <= 0)
            return "0%";
        return Math.round(covered * 100.0 / total) + "%";
    }
}
