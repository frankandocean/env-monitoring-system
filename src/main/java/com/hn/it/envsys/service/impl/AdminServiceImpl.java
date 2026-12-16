package com.hn.it.envsys.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.hn.it.envsys.entity.Admin;
import com.hn.it.envsys.mapper.AdminMapper;
import com.hn.it.envsys.service.AdminService;
import org.springframework.stereotype.Service;

@Service
public class AdminServiceImpl
        extends ServiceImpl<AdminMapper, Admin>
        implements AdminService {
}
