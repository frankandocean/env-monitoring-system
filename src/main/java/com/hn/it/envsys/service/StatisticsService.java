/*
 * @author wst1911 网格员核实模块
 */
package com.hn.it.envsys.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.hn.it.envsys.entity.Statistics;

import java.util.List;
import java.util.Map;

public interface StatisticsService extends IService<Statistics> {

    //按省分组统计各污染物超标条数（大屏右侧三个柱状图）
    List<Map<String, Object>> provinceItemTotal();

    //按 AQI 等级分组统计条数（大屏的等级分布饼图）
    List<Map<String, Object>> aqiDistributeTotal();

    //按月份分组统计条数（大屏的 12 个月趋势折线图）
    List<Map<String, Object>> aqiTrendTotal();
}
