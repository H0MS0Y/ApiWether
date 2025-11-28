// app/page.tsx

'use client'; // ต้องเพิ่มบรรทัดนี้เพื่อระบุว่าเป็น Client Component

import { useState, useCallback } from 'react';

// โครงสร้างข้อมูลที่คาดว่าจะได้รับ
interface WeatherData {
  latitude: number;
  longitude: number;
  current_weather: {
    temperature: number;
    // ... ข้อมูลอื่น ๆ
  };
}

export default function Home() {
  // State สำหรับพิกัดที่ผู้ใช้กรอก (กำหนดค่าเริ่มต้นเป็น กทม. เพื่อความสะดวก)
  const [latInput, setLatInput] = useState<string>('13.75');
  const [lonInput, setLonInput] = useState<string>('100.51');

  // State สำหรับแสดงผลลัพธ์และสถานะ
  const [temperature, setTemperature] = useState<number | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [fetchedCoords, setFetchedCoords] = useState<{ lat: number | null, lon: number | null }>({ lat: null, lon: null });

  // ฟังก์ชันสำหรับเรียก API (ใช้ useCallback เพื่อประสิทธิภาพ)
  const fetchWeather = useCallback(async (lat: number, lon: number) => {
    setLoading(true);
    setError(null);
    setTemperature(null);
    setFetchedCoords({ lat: null, lon: null }); // เคลียร์พิกัดเก่า

    const API_URL = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`;

    try {
      const response = await fetch(API_URL);

      if (!response.ok) {
        throw new Error(`HTTP error! สถานะ: ${response.status}`);
      }

      const data: WeatherData = await response.json();

      if (data.current_weather && typeof data.current_weather.temperature === 'number') {
        setTemperature(data.current_weather.temperature);
        setFetchedCoords({ lat, lon }); // บันทึกพิกัดที่ใช้สำเร็จ
      } else {
        setError('ไม่พบข้อมูลอุณหภูมิปัจจุบันใน API response.');
      }

    } catch (err) {
      console.error("Error fetching weather data:", err);
      setError(`เกิดข้อผิดพลาดในการโหลดข้อมูล: ${err instanceof Error ? err.message : 'Unknown error'}`);
    } finally {
      setLoading(false);
    }
  }, []);

  // ฟังก์ชันจัดการการ Submit Form
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const lat = parseFloat(latInput);
    const lon = parseFloat(lonInput);

    // ตรวจสอบความถูกต้องของ Input
    if (isNaN(lat) || isNaN(lon) || lat < -90 || lat > 90 || lon < -180 || lon > 180) {
      setError('กรุณาใส่ค่าละติจูด (-90 ถึง 90) และลองจิจูด (-180 ถึง 180) ที่ถูกต้อง');
      return;
    }

    fetchWeather(lat, lon); // เรียกฟังก์ชัน Fetch
  };

  // การกำหนดข้อความแสดงผล
  let displayInfo = '';
  let resultClassName = 'bg-gray-50 text-gray-500';

  if (loading) {
    displayInfo = '... กำลังโหลดข้อมูลสภาพอากาศ ...';
    resultClassName = 'bg-yellow-100 text-yellow-700';
  } else if (error) {
    displayInfo = `❌ ${error}`;
    resultClassName = 'bg-red-100 border border-red-400 text-red-700';
  } else if (temperature !== null && fetchedCoords.lat !== null && fetchedCoords.lon !== null) {
    // รูปแบบผลลัพธ์ตามที่ผู้ใช้ต้องการ
    displayInfo = `Current temperature at ${fetchedCoords.lat},${fetchedCoords.lon} = ${temperature} C`;
    resultClassName = 'bg-indigo-50 border border-indigo-300 text-indigo-700';
  } else {
    displayInfo = 'กรุณากรอกพิกัดและกดปุ่มเพื่อดูสภาพอากาศ';
  }


  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-100 font-sans p-4">
      <div
        className="
                    flex flex-col items-center p-12 bg-white rounded-xl shadow-2xl 
                    max-w-xl w-full transition-all duration-300 hover:shadow-xl
                "
      >
        <h1 className="text-3xl font-extrabold mb-8 text-gray-800 border-b-2 border-indigo-500 pb-2">
          🌍 ระบบค้นหาสภาพอากาศตามพิกัด
        </h1>

        {/* 2. Form รับ Input จากผู้ใช้ */}
        <form onSubmit={handleSubmit} className="w-full max-w-sm mb-8 space-y-4">
          <div className="flex flex-col">
            <label htmlFor="latitude" className="mb-1 text-gray-600 font-medium">
              ละติจูด (Latitude)
            </label>
            <input
              id="latitude"
              type="text"
              value={latInput}
              onChange={(e) => setLatInput(e.target.value)}
              className="p-3 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 text-lg"
              placeholder="เช่น 13.75"
              required
            />
          </div>

          <div className="flex flex-col">
            <label htmlFor="longitude" className="mb-1 text-gray-600 font-medium">
              ลองจิจูด (Longitude)
            </label>
            <input
              id="longitude"
              type="text"
              value={lonInput}
              onChange={(e) => setLonInput(e.target.value)}
              className="p-3 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 text-lg"
              placeholder="เช่น 100.51"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`w-full py-3 rounded-lg text-white font-bold text-xl transition-colors duration-200 ${loading
                ? 'bg-gray-400 cursor-not-allowed'
                : 'bg-indigo-600 hover:bg-indigo-700'
              }`}
          >
            {loading ? 'กำลังโหลด...' : 'ค้นหาสภาพอากาศ'}
          </button>
        </form>

        {/* 3. ส่วนแสดงผลลัพธ์ */}
        <div className={`p-4 rounded-lg w-full text-center transition-colors duration-300 ${resultClassName}`}>
          <p className="text-xl font-medium">
            {displayInfo}
          </p>
        </div>

        <p className="text-sm text-gray-400 mt-6">
          Data provided by Open-Meteo
        </p>

      </div>
    </main>
  );
}