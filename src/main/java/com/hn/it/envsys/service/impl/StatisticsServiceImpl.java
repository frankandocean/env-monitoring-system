/*
 * @author wst1911 网格员核实模块
 */
package com.hn.it.envsys.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.hn.it.envsys.entity.Statistics;
import com.hn.it.envsys.mapper.StatisticsMapper;
import com.hn.it.envsys.service.StatisticsService;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;

@Service
public class StatisticsServiceImpl
        extends ServiceImpl<StatisticsMapper, Statistics>
        implements StatisticsService {

    @Override
    public List<Map<String, Object>> provinceItemTotal() {
        return baseMapper.provinceItemTotal();
    }

    @Override
    public List<Map<String, Object>> aqiDistributeTotal() {
        return baseMapper.aqiDistributeTotal();
    }

    @Override
    public List<Map<String, Object>> aqiTrendTotal() {
        return baseMapper.aqiTrendTotal();
    }
}
