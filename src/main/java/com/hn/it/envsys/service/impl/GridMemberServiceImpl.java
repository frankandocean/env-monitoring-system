/*
 * @author wst1911 网格员核实模块
 */
package com.hn.it.envsys.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.hn.it.envsys.entity.GridMember;
import com.hn.it.envsys.mapper.GridMemberMapper;
import com.hn.it.envsys.service.GridMemberService;
import org.springframework.stereotype.Service;

@Service
public class GridMemberServiceImpl
        extends ServiceImpl<GridMemberMapper, GridMember>
        implements GridMemberService {
}
