
package com.gather.backend.service;

import org.springframework.stereotype.Service;

import java.util.concurrent.ConcurrentHashMap;

@Service
public class RateLimitService {

    private static class RequestRecord {
        private int count;
        private long windowStart;

        RequestRecord(long windowStart) {
            this.count = 1;
            this.windowStart = windowStart;
        }
    }

    private final ConcurrentHashMap<String, RequestRecord> requests = new ConcurrentHashMap<>();

    public synchronized boolean isAllowed(
            String key,
            int maxRequests,
            long windowMillis) {

        long now = System.currentTimeMillis();

        RequestRecord record = requests.get(key);

        if (record == null || now - record.windowStart >= windowMillis) {
            requests.put(key, new RequestRecord(now));
            return true;
        }

        if (record.count >= maxRequests) {
            return false;
        }

        record.count++;
        return true;
    }
}
