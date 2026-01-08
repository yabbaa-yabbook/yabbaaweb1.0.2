import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface TokenMetricsRequest {
  total_supply: number;
  burned_tokens: number;
  total_holders: number;
  circulating_supply: number;
  burn_rate_percent: number;
}

interface AnalyticsResponse {
  success: boolean;
  message: string;
  data?: any;
}

Deno.serve(async (req: Request) => {
  try {
    if (req.method === "OPTIONS") {
      return new Response(null, {
        status: 200,
        headers: corsHeaders,
      });
    }

    const url = new URL(req.url);
    const pathname = url.pathname;

    if (pathname.includes("/yab-analytics/metrics") && req.method === "GET") {
      const metrics = {
        total_supply: 1_000_000_000,
        burned_tokens: 5_250_000,
        total_holders: 2847,
        circulating_supply: 994_750_000,
        burn_rate_percent: 0.0052,
        timestamp: new Date().toISOString(),
      };

      return new Response(JSON.stringify(metrics), {
        status: 200,
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      });
    }

    if (pathname.includes("/yab-analytics/staking") && req.method === "GET") {
      const stakingData = {
        total_staked: 250_000_000,
        active_stakers: 1234,
        current_apy: 15.5,
        pool_size_24h: 2_500_000,
        total_rewards_distributed: 62_500_000,
        timestamp: new Date().toISOString(),
      };

      return new Response(JSON.stringify(stakingData), {
        status: 200,
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      });
    }

    if (pathname.includes("/yab-analytics/holders") && req.method === "GET") {
      const holders = [
        { rank: 1, address: "0x1234...5678", balance: 145_000_000, percentage: 14.5 },
        { rank: 2, address: "0x8765...4321", balance: 98_500_000, percentage: 9.85 },
        { rank: 3, address: "0xabcd...efgh", balance: 75_200_000, percentage: 7.52 },
        { rank: 4, address: "0xijkl...mnop", balance: 62_300_000, percentage: 6.23 },
        { rank: 5, address: "0xqrst...uvwx", balance: 48_900_000, percentage: 4.89 },
      ];

      return new Response(JSON.stringify(holders), {
        status: 200,
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      });
    }

    if (pathname.includes("/yab-analytics/health")) {
      const health: AnalyticsResponse = {
        success: true,
        message: "YAB Analytics API is running",
        data: {
          version: "1.0.0",
          uptime: Date.now(),
          endpoints: ["/metrics", "/staking", "/holders", "/health"],
        },
      };

      return new Response(JSON.stringify(health), {
        status: 200,
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      });
    }

    const response: AnalyticsResponse = {
      success: false,
      message: "Endpoint not found",
    };

    return new Response(JSON.stringify(response), {
      status: 404,
      headers: {
        ...corsHeaders,
        "Content-Type": "application/json",
      },
    });
  } catch (error) {
    const errorResponse: AnalyticsResponse = {
      success: false,
      message: "Internal server error",
      data: error instanceof Error ? error.message : "Unknown error",
    };

    return new Response(JSON.stringify(errorResponse), {
      status: 500,
      headers: {
        ...corsHeaders,
        "Content-Type": "application/json",
      },
    });
  }
});
