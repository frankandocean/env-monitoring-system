/*
 * @author wst1911 网格员核实模块
 */
package com.hn.it.envsys.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.hn.it.envsys.entity.ApiFeedback;
import com.hn.it.envsys.mapper.ApiFeedbackMapper;
import com.hn.it.envsys.service.ApiFeedbackService;
import org.springframework.stereotype.Service;

@Service
public class ApiFeedbackServiceImpl
        extends ServiceImpl<ApiFeedbackMapper, ApiFeedback>
        implements ApiFeedbackService {
}
