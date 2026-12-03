package com.example.traffic_management_system.Dto;

public class ErrorDetection {
    private int status;
    private String message;
    public ErrorDetection(int status,String message)
    {
        this.message=message;
        this.status=status;
    }
    public int getStatus(){return status;}
    public String getMessage(){return message;}
}
