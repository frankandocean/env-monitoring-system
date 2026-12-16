package com.hn.it.envsys.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.hn.it.envsys.entity.GridProvince;
import com.hn.it.envsys.mapper.GridProvinceMapper;
import com.hn.it.envsys.service.GridProvinceService;
import org.springframework.stereotype.Service;

@Service
public class GridProvinceServiceImpl
        extends ServiceImpl<GridProvinceMapper, GridProvince>
        implements GridProvinceService {
}
