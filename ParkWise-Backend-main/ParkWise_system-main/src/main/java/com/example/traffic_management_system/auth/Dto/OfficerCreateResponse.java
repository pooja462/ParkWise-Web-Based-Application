
package com.example.traffic_management_system.auth.Dto;

public class OfficerCreateResponse {

    private String message;
    private String officerEmail;
    private String officerCode;

    public OfficerCreateResponse() {
    }

    public OfficerCreateResponse(
            String message,
            String officerEmail,
            String officerCode
    ) {
        this.message = message;
        this.officerEmail = officerEmail;
        this.officerCode = officerCode;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }

    public String getOfficerEmail() {
        return officerEmail;
    }

    public void setOfficerEmail(String officerEmail) {
        this.officerEmail = officerEmail;
    }

    public String getOfficerCode() {
        return officerCode;
    }

    public void setOfficerCode(String officerCode) {
        this.officerCode = officerCode;
    }
}
