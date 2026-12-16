package com.hn.it.envsys.web.common;

import com.hn.it.envsys.entity.Aqi;
import com.hn.it.envsys.entity.GridCity;
import com.hn.it.envsys.entity.GridProvince;
import com.hn.it.envsys.service.AqiService;
import com.hn.it.envsys.service.GridCityService;
import com.hn.it.envsys.service.GridProvinceService;
import com.hn.it.envsys.util.R;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

//公共接口：无需登录。省列表、市列表、AQI等级字典
@RestController
@RequestMapping("/common")
@CrossOrigin
public class CommonController {

    @Autowired
    private GridProvinceService gridProvinceService;
    @Autowired
    private GridCityService gridCityService;
    @Autowired
    private AqiService aqiService;

    //省列表
    @GetMapping("/provinces")
    public R provinces(){
        List<GridProvince> list = gridProvinceService.list();
        return new R(2000, "查询成功", list);
    }

    //某省下的市列表（不传provinceId则返回全部）
    @GetMapping("/cities")
    public R cities(Integer provinceId){
        List<GridCity> list;
        if(provinceId == null){
            list = gridCityService.list();
        }else{
            list = gridCityService.lambdaQuery().eq(GridCity::getProvinceId, provinceId).list();
        }
        return new R(2000, "查询成功", list);
    }

    //AQI等级字典
    @GetMapping("/aqi/list")
    public R aqiList(){
        List<Aqi> list = aqiService.list();
        return new R(2000, "查询成功", list);
    }
}
