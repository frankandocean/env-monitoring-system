package com.hn.it.envsys.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.hn.it.envsys.entity.Aqi;

import java.util.Map;

public interface AqiService extends IService<Aqi> {
    //根据 so2/co/spm 数值计算三个等级和综合等级（aqiId）
    Map<String,Object> calcLevels(int so2, int co, int spm);
}
