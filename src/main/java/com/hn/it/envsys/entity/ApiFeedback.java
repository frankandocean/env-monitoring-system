package com.hn.it.envsys.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableField;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;

@TableName("aqi_feedback")
public class ApiFeedback {
    @TableId(value = "af_id", type = IdType.AUTO)
    private int afId;

    @TableField("tel_id")
    private String telId;

    @TableField("province_id")
    private int provinceId;

    @TableField("city_id")
    private int cityId;

    private String address;

    private String information;

    @TableField("estimated_grade")
    private int estimatedGrade;

    @TableField("af_date")
    private String afDate;

    @TableField("af_time")
    private String afTime;

    @TableField("gm_id")
    private int gmId;

    //核实状态文字（不存数据库，查询时根据 state 计算：未指派/已指派待核实/已核实）
    @TableField(exist = false)
    private String statusText;

    public String getStatusText() {
        return statusText;
    }

    public void setStatusText(String statusText) {
        this.statusText = statusText;
    }

    @TableField("assign_date")
    private String assignDate;

    @TableField("assign_time")
    private String assignTime;

    private int state;

    private String remarks;

    public int getAfId() {
        return afId;
    }

    public void setAfId(int afId) {
        this.afId = afId;
    }

    public String getTelId() {
        return telId;
    }

    public void setTelId(String telId) {
        this.telId = telId;
    }

    public int getProvinceId() {
        return provinceId;
    }

    public void setProvinceId(int provinceId) {
        this.provinceId = provinceId;
    }

    public int getCityId() {
        return cityId;
    }

    public void setCityId(int cityId) {
        this.cityId = cityId;
    }

    public String getAddress() {
        return address;
    }

    public void setAddress(String address) {
        this.address = address;
    }

    public String getInformation() {
        return information;
    }

    public void setInformation(String information) {
        this.information = information;
    }

    public int getEstimatedGrade() {
        return estimatedGrade;
    }

    public void setEstimatedGrade(int estimatedGrade) {
        this.estimatedGrade = estimatedGrade;
    }

    public String getAfDate() {
        return afDate;
    }

    public void setAfDate(String afDate) {
        this.afDate = afDate;
    }

    public String getAfTime() {
        return afTime;
    }

    public void setAfTime(String afTime) {
        this.afTime = afTime;
    }

    public int getGmId() {
        return gmId;
    }

    public void setGmId(int gmId) {
        this.gmId = gmId;
    }

    public String getAssignDate() {
        return assignDate;
    }

    public void setAssignDate(String assignDate) {
        this.assignDate = assignDate;
    }

    public String getAssignTime() {
        return assignTime;
    }

    public void setAssignTime(String assignTime) {
        this.assignTime = assignTime;
    }

    public int getState() {
        return state;
    }

    public void setState(int state) {
        this.state = state;
    }

    public String getRemarks() {
        return remarks;
    }

    public void setRemarks(String remarks) {
        this.remarks = remarks;
    }}
