package com.sh.app.dto;

import jakarta.validation.constraints.Size;

public class ReviewLeaveRequest {

    @Size(max = 500, message = "Comment cannot exceed 500 characters")
    private String reviewComment;

    public ReviewLeaveRequest() {
    }

    public String getReviewComment() {
        return reviewComment;
    }

    public void setReviewComment(String reviewComment) {
        this.reviewComment = reviewComment;
    }
}