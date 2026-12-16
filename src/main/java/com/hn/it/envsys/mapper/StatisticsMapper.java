/*
 * @author wst1911 网格员核实模块
 */
package com.hn.it.envsys.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.hn.it.envsys.entity.Statistics;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Select;

import java.util.List;
import java.util.Map;

@Mapper
public interface StatisticsMapper extends BaseMapper<Statistics> {

    //按省分组统计各污染物的超标条数（等级 >= 3 即轻度污染及以上，视为超标）
    @Select("SELECT s.province_id AS provinceId, p.province_name AS provinceName, p.province_abbr AS provinceAbbr, " +
            "COUNT(*) AS total, " +
            "SUM(CASE WHEN s.so2_level >= 3 THEN 1 ELSE 0 END) AS so2Count, " +
            "SUM(CASE WHEN s.co_level  >= 3 THEN 1 ELSE 0 END) AS coCount, " +
            "SUM(CASE WHEN s.spm_level >= 3 THEN 1 ELSE 0 END) AS spmCount " +
            "FROM statistics s LEFT JOIN grid_province p ON s.province_id = p.province_id " +
            "GROUP BY s.province_id, p.province_name, p.province_abbr " +
            "ORDER BY total DESC")
    List<Map<String, Object>> provinceItemTotal();

    //按 AQI 等级分组统计条数，并带出字典里的等级名称与颜色
    @Select("SELECT s.aqi_id AS aqiId, a.aqi_explain AS aqiExplain, a.chinese_explain AS chineseExplain, " +
            "a.color AS color, COUNT(*) AS total " +
            "FROM statistics s LEFT JOIN aqi a ON s.aqi_id = a.aqi_id " +
            "GROUP BY s.aqi_id, a.aqi_explain, a.chinese_explain, a.color " +
            "ORDER BY s.aqi_id")
    List<Map<String, Object>> aqiDistributeTotal();

    //按月统计确认数据条数（用于大屏的 12 个月超标趋势）
    @Select("SELECT DATE_FORMAT(s.confirm_date, '%Y-%m') AS month, COUNT(*) AS total " +
            "FROM statistics s " +
            "WHERE s.confirm_date IS NOT NULL AND s.confirm_date <> '' " +
            "GROUP BY DATE_FORMAT(s.confirm_date, '%Y-%m') " +
            "ORDER BY month")
    List<Map<String, Object>> aqiTrendTotal();
}
