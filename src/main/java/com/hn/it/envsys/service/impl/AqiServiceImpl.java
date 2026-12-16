package com.hn.it.envsys.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.hn.it.envsys.entity.Aqi;
import com.hn.it.envsys.mapper.AqiMapper;
import com.hn.it.envsys.service.AqiService;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class AqiServiceImpl
        extends ServiceImpl<AqiMapper, Aqi>
        implements AqiService {

    //根据 so2/co/spm 三个浓度值，到 aqi 字典表里匹配区间得出等级（1~6级），
    //综合空气质量指数级别取三者中最高的等级
    public Map<String,Object> calcLevels(int so2, int co, int spm){
        Map<String,Object> levels = new HashMap<>();
        int so2Level = matchLevel(so2, "so2");
        int coLevel = matchLevel(co, "co");
        int spmLevel = matchLevel(spm, "spm");
        levels.put("so2Level", so2Level);
        levels.put("coLevel", coLevel);
        levels.put("spmLevel", spmLevel);
        //综合等级 = 三项中最高的一级
        int aqiId = Math.max(so2Level, Math.max(coLevel, spmLevel));
        levels.put("aqiId", aqiId);
        return levels;
    }

    //按字段名找到该浓度值落在的级别（返回 aqi_id 即级别号 1~6）
    private int matchLevel(int value, String field){
        List<Aqi> list = list();
        for(Aqi a : list){
            int min = 0, max = 0;
            if("so2".equals(field)){ min = a.getSo2Min(); max = a.getSo2Max(); }
            if("co".equals(field)){ min = a.getCoMin(); max = a.getCoMax(); }
            if("spm".equals(field)){ min = a.getSpmMin(); max = a.getSpmMax(); }
            if(value >= min && value <= max)
                return a.getAqiId();
        }
        //超出最高区间按第六级处理
        return 6;
    }
}
