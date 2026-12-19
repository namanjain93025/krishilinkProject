package com.smart_mandi.dto.external;

import java.util.List;

public record DharunFetchResult(
        List<MandiPriceDto> records,
        Integer total,
        boolean truncated
) {
}
