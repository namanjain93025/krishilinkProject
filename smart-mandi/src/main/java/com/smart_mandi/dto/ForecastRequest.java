
package com.smart_mandi.dto;

import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ForecastRequest {

    private Long mandiId;

    private String commodity;

    private String variety;

    @Builder.Default
    private int days = 7;
}