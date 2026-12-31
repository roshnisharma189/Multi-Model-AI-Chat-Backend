import { redisClient } from "../config/redis.js";

const authenticatedRateLimiter = async (req, res, next) => {
    try {

        // using db to fetch data then apply ratelimiter, So Redis usage get wastage
    // can't use ratelimiter 1st bcoz user id ,token verification done in authen 
        const userId = req.userId;

        const key = `rate-limit:user:${userId}`;

        const requestCount = await redisClient.incr(key);

        if (requestCount === 1) {
            await redisClient.expire(key, 60);
        }

        if (requestCount > 20) {
            const remainingTime = await redisClient.ttl(key);

            return res.status(429).json({
                message: `Too many requests. Try again after ${remainingTime} seconds.`
            });
        }

        next();
    } catch (error) {
        console.log("Authenticated rate limiter error:", error);
        next();
    }
};

export default authenticatedRateLimiter;