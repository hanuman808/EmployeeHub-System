package com.sh.app.entity;

import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonValue;

public enum Gender {
    MALE("Male"), FEMALE("Female"), OTHER("Other");

    private final String label;

    Gender(String label) { this.label = label; }

    @JsonValue
    public String getLabel() { return label; }

    @JsonCreator
    public static Gender from(String value) {
        for (Gender g : values()) {
            if (g.label.equalsIgnoreCase(value) || g.name().equalsIgnoreCase(value)) return g;
        }
        throw new IllegalArgumentException("Gender must be Male, Female or Other");
    }
}
