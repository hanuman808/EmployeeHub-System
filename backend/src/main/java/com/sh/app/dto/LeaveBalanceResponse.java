package com.sh.app.dto;

public class LeaveBalanceResponse {

    private int total;
    private int used;
    private int pending;
    private int available;

    public LeaveBalanceResponse() {
    }

    public LeaveBalanceResponse(
            int total,
            int used,
            int pending,
            int available
    ) {
        this.total = total;
        this.used = used;
        this.pending = pending;
        this.available = available;
    }

    public int getTotal() {
        return total;
    }

    public int getUsed() {
        return used;
    }

    public int getPending() {
        return pending;
    }

    public int getAvailable() {
        return available;
    }
}