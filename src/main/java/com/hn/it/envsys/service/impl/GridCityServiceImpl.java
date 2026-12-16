package com.hn.it.envsys.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.hn.it.envsys.entity.GridCity;
import com.hn.it.envsys.mapper.GridCityMapper;
import com.hn.it.envsys.service.GridCityService;
import org.springframework.stereotype.Service;

@Service
public class GridCityServiceImpl
        extends ServiceImpl<GridCityMapper, GridCity>
        implements GridCityService {
}
