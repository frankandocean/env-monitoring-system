/*
 * @author Qzq6666 公众监督模块
 */
package com.hn.it.envsys.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.hn.it.envsys.entity.Supervisor;
import com.hn.it.envsys.mapper.SupervisorMapper;
import com.hn.it.envsys.service.SupervisorService;
import org.springframework.stereotype.Service;

@Service
public class SupervisorServiceImpl
        extends ServiceImpl<SupervisorMapper, Supervisor>
        implements SupervisorService {
}
