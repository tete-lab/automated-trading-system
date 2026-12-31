"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  createChart,
  ColorType,
  CrosshairMode,
  CandlestickSeries,
  LineSeries,
  HistogramSeries, // 거래량용
  LineType         // 곡선형 설정을 위해 필요
} from "lightweight-charts";
import { Card } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import type { Stock } from "@/components/dashboard/stock";
import type { DailyPrice } from "@/lib/api";

interface StockDailyProps {
  selectedStock: Stock | null;
  prices?: DailyPrice[];
}

export function StockGraph({ selectedStock, prices }: StockDailyProps){

  const stockName = selectedStock?.stockName || "선택된 종목";

  const chartContainerRef = useRef<HTMLDivElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);

  const [showTooltip, setShowTooltip] = useState(true); //기본 툴팁
  const [showEma, setShowEma] = useState(false); //ema 12, 26선
  const [showSma, setShowSma] = useState(false); //sma20, 50 선
  const [showVolume, setShowVolume] = useState(false); //거래량

  const chartRef = useRef<any>(null);
  const candlestickSeriesRef = useRef<any>(null);
  const volumeSeriesRef = useRef<any>(null);
  const ema12Ref = useRef<any>(null);
  const ema26Ref = useRef<any>(null);
  const sma20Ref = useRef<any>(null);
  const sma50Ref = useRef<any>(null);
  const showTooltipRef = useRef(showTooltip);

  useEffect(() => { showTooltipRef.current = showTooltip; }, [showTooltip]);

  // 지표 가시성 제어 (확대 상태 유지)
  useEffect(() => {
    ema12Ref.current?.applyOptions({ visible: showEma });
    ema26Ref.current?.applyOptions({ visible: showEma });
  }, [showEma]);

  useEffect(() => {
    sma20Ref.current?.applyOptions({ visible: showSma });
    sma50Ref.current?.applyOptions({ visible: showSma });
  }, [showSma]);

  useEffect(() => {
    volumeSeriesRef.current?.applyOptions({ visible: showVolume });
  }, [showVolume]);

  useEffect(() => {
    if (!chartContainerRef.current) return;

    const chart = createChart(chartContainerRef.current, {
      layout: { background: { type: ColorType.Solid, color: "transparent" }, textColor: "#333" },
      width: chartContainerRef.current.clientWidth,
      height: 500, // 거래량이 추가되어 높이를 조금 키움
      grid: { vertLines: { visible: false }, horzLines: { color: "#f0f0f0" } },
      crosshair: { mode: CrosshairMode.Normal },
      // 오른쪽 가격축 외에 거래량용 축 설정
      rightPriceScale: {
        scaleMargins: { top: 0.1, bottom: 0.25 }, // 주가 차트 영역
        borderVisible: false,
      },
    });
    chartRef.current = chart;

    // 1. 캔들스틱 시리즈
    candlestickSeriesRef.current = chart.addSeries(CandlestickSeries, {
      upColor: "#ef5350", downColor: "#26a69a", borderVisible: false, wickUpColor: "#ef5350", wickDownColor: "#26a69a",
    });

    // 2. 거래량 시리즈 (Histogram)
    volumeSeriesRef.current = chart.addSeries(HistogramSeries, {
      color: "#E5E7EB",
      priceFormat: { type: "volume" },
      priceScaleId: "", // 별도 스케일 사용
      visible: false, // 초기 숨김
    });

    // 거래량 축의 위치를 차트 하단 20% 지점에 배치
    chart.priceScale("").applyOptions({
      scaleMargins: { top: 0.8, bottom: 0 },
    });

    // 3. 곡선형 이동평균선 (lineType: LineType.Curved 추가)
    const lineOptions = { lineWidth: 2, lineType: LineType.Curved, visible:false};

    // @ts-ignore
    ema12Ref.current = chart.addSeries(LineSeries, { ...lineOptions, color: "#FF6B35" });
    // @ts-ignore
    ema26Ref.current = chart.addSeries(LineSeries, { ...lineOptions, color: "#F7931E" });
    // @ts-ignore
    sma20Ref.current = chart.addSeries(LineSeries, { ...lineOptions, color: "#4BC0C0", lineStyle: 2 });
    // @ts-ignore
    sma50Ref.current = chart.addSeries(LineSeries, { ...lineOptions, color: "#9B59B6", lineStyle: 2 });

    // 툴팁 로직 (거래량 정보 포함)
    chart.subscribeCrosshairMove((param) => {
      const tooltip = tooltipRef.current;
      if (!tooltip || !chartContainerRef.current) return;

      if (!showTooltipRef.current || !param.point || !param.time) {
        tooltip.style.display = "none";
      } else {
        const data = param.seriesData.get(candlestickSeriesRef.current) as any;
        const volData = param.seriesData.get(volumeSeriesRef.current) as any;
        if (data) {
          tooltip.style.display = "block";
          tooltip.innerHTML = `
            <div style="color: #666; font-size: 11px; margin-bottom: 4px;">일자: ${data.time}</div>
            <div style="display: grid; grid-template-columns: 40px 1fr; gap: 4px; font-size: 12px;">
              <span style="color: #888">시가</span> <span style="font-weight: bold">${data.open.toLocaleString()}</span>
              <span style="color: #ef5350">고가</span> <span style="font-weight: bold; color: #ef5350">${data.high.toLocaleString()}</span>
              <span style="color: #26a69a">저가</span> <span style="font-weight: bold; color: #26a69a">${data.low.toLocaleString()}</span>
              <span style="color: #333">종가</span> <span style="font-weight: bold">${data.close.toLocaleString()}</span>
              <span style="color: #888; border-top: 1px solid #eee; padding-top: 4px;">거래</span> 
              <span style="font-weight: bold; border-top: 1px solid #eee; padding-top: 4px;">${volData?.value.toLocaleString() ?? "-"}</span>
            </div>
          `;
          let left = param.point.x + 15;
          if (left > chartContainerRef.current.clientWidth - 150) left = param.point.x - 140;
          tooltip.style.left = left + "px";
          tooltip.style.top = param.point.y + 15 + "px";
        }
      }
    });

    const handleResize = () => chart.applyOptions({ width: chartContainerRef.current!.clientWidth });
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      chart.remove();
    };
  }, []);

  // 종목이 바뀌면 수집된 시세로 차트를 다시 그린다. 값이 없는 날은 그리지 않는다.
  useEffect(() => {
    const days = prices ?? [];
    const candles = days.filter(d => d.openPrice !== null && d.highPrice !== null && d.lowPrice !== null);
    candlestickSeriesRef.current?.setData(candles.map(d => ({
      time: d.baseDate, open: d.openPrice, high: d.highPrice, low: d.lowPrice, close: d.closePrice,
    })));
    volumeSeriesRef.current?.setData(candles.filter(d => d.volume !== null).map(d => ({
      time: d.baseDate,
      value: d.volume,
      color: d.closePrice >= d.openPrice! ? "rgba(239, 83, 80, 0.3)" : "rgba(38, 166, 154, 0.3)",
    })));
    const line = (key: "ema12" | "ema26" | "sma20" | "sma50") =>
      days.filter(d => d[key] !== null).map(d => ({ time: d.baseDate, value: d[key] }));
    ema12Ref.current?.setData(line("ema12"));
    ema26Ref.current?.setData(line("ema26"));
    sma20Ref.current?.setData(line("sma20"));
    sma50Ref.current?.setData(line("sma50"));
    chartRef.current?.timeScale().fitContent();
  }, [prices]);

  return (
      <Card className="p-6 rounded-2xl relative shadow-sm border-slate-200">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <h3 className="font-semibold tracking-tight ">일자별 시세 차트</h3>
            <p className="text-xs text-muted-foreground mt-1">{selectedStock ? `${stockName} 가 선택 되었습니다.` : '종목을 선택하세요'}</p>
          </div>

          {/* 컨트롤 패널 */}
          <div className="flex flex-wrap gap-4 items-center bg-slate-50/50 p-2 rounded-xl border border-slate-100">
            <div className="flex items-center space-x-2 px-2">
              <Switch id="vol-mode" checked={showVolume} onCheckedChange={setShowVolume} />
              <Label htmlFor="vol-mode" className="text-xs font-medium cursor-pointer">거래량</Label>
            </div>
            <div className="flex items-center space-x-2 px-2 border-l border-slate-200">
              <Switch id="ema-mode" checked={showEma} onCheckedChange={setShowEma} />
              <Label htmlFor="ema-mode" className="text-xs font-medium cursor-pointer text-[#FF6B35]">EMA</Label>
            </div>
            <div className="flex items-center space-x-2 px-2 border-l border-slate-200">
              <Switch id="sma-mode" checked={showSma} onCheckedChange={setShowSma} />
              <Label htmlFor="sma-mode" className="text-xs font-medium cursor-pointer text-[#4BC0C0]">SMA</Label>
            </div>
            <div className="flex items-center space-x-2 px-2 border-l border-slate-200">
              <Switch id="tooltip-mode" checked={showTooltip} onCheckedChange={setShowTooltip} />
              <Label htmlFor="tooltip-mode" className="text-xs font-medium cursor-pointer">상세툴팁</Label>
            </div>
          </div>
        </div>

        <div className="relative w-full">
          <div ref={chartContainerRef} className="w-full bg-white rounded-xl" style={{ minHeight: "500px" }} />
          <div ref={tooltipRef} className="absolute hidden z-50 p-3 bg-white/98 backdrop-blur-md border border-slate-200 rounded-lg shadow-2xl pointer-events-none" style={{ width: "140px" }} />
        </div>
      </Card>
  );
}