// store/seatStore.ts
import { create } from 'zustand';
import { SeatInfo, Station, Coordinates, Direction } from '@/lib/types';

interface SeatStore {
  // 선택된 노선/호차/방향
  selectedLine: string;
  selectedDirection: Direction;
  selectedCar: number;

  // 좌석 데이터
  seats: SeatInfo[];
  loading: boolean;

  // 내 세션 ID (등록한 경우)
  mySessionId: string | null;

  // GPS 관련
  currentPosition: Coordinates | null;
  nearestStation: Station | null;
  gpsError: string | null;

  // 열차 매칭
  selectedTrainNo: string | null;

  // Actions
  setSelectedLine: (lineId: string) => void;
  setSelectedDirection: (direction: Direction) => void;
  setSelectedCar: (carNumber: number) => void;
  setSeats: (seats: SeatInfo[]) => void;
  setLoading: (loading: boolean) => void;
  setMySessionId: (sessionId: string | null) => void;
  setCurrentPosition: (position: Coordinates | null) => void;
  setNearestStation: (station: Station | null) => void;
  setGpsError: (error: string | null) => void;
  setSelectedTrainNo: (trainNo: string | null) => void;

  // API calls
  fetchSeats: (silent?: boolean) => Promise<void>; // silent: 백그라운드 폴링용 (loading 상태 변경 안함)
  registerSeat: (data: any) => Promise<void>;
  deleteSeat: (sessionId: string) => Promise<void>;
  updateMyLocation: (currentStation: string) => Promise<void>;
  reserveSeat: (sessionId: string) => Promise<void>;
  thankSeat: (sessionId: string) => Promise<void>;
}

export const useSeatStore = create<SeatStore>((set, get) => ({
  selectedLine: 'line-2',
  selectedDirection: 'inner',
  selectedCar: 4,
  seats: [],
  loading: false,
  mySessionId: null,
  currentPosition: null,
  nearestStation: null,
  gpsError: null,
  selectedTrainNo: null,

  setSelectedLine: (lineId) => {
    set({ selectedLine: lineId });
    if (typeof window !== 'undefined') {
      localStorage.setItem('selectedLine', lineId);
    }
  },
  setSelectedDirection: (direction) => {
    set({ selectedDirection: direction });
    if (typeof window !== 'undefined') {
      localStorage.setItem('selectedDirection', direction);
    }
  },
  setSelectedCar: (carNumber) => {
    set({ selectedCar: carNumber });
    if (typeof window !== 'undefined') {
      localStorage.setItem('selectedCar', String(carNumber));
    }
  },
  setSeats: (seats) => set({ seats }),
  setLoading: (loading) => set({ loading }),
  setMySessionId: (sessionId) => set({ mySessionId: sessionId }),
  setCurrentPosition: (position) => set({ currentPosition: position }),
  setNearestStation: (station) => set({ nearestStation: station }),
  setGpsError: (error) => set({ gpsError: error }),
  setSelectedTrainNo: (trainNo) => {
    set({ selectedTrainNo: trainNo });
    if (typeof window !== 'undefined') {
      if (trainNo) {
        localStorage.setItem('selectedTrainNo', trainNo);
      } else {
        localStorage.removeItem('selectedTrainNo');
      }
    }
  },

  fetchSeats: async (silent = false) => {
    const { selectedLine, selectedDirection, selectedCar, seats: currentSeats } = get();

    // silent가 아닐 때만 loading 상태 변경 (버튼 클릭 등 명시적 새로고침)
    if (!silent) {
      set({ loading: true });
    }

    try {
      const response = await fetch(
        `/api/seats?lineId=${selectedLine}&carNumber=${selectedCar}&direction=${selectedDirection}`
      );
      const result = await response.json();

      if (result.success) {
        const newSeats = result.data.seats;

        // 데이터가 실제로 변경됐을 때만 업데이트 (불필요한 리렌더링 방지)
        const hasChanged = JSON.stringify(currentSeats) !== JSON.stringify(newSeats);
        if (hasChanged) {
          set({ seats: newSeats });
        }
      }
    } catch (error) {
      console.error('Failed to fetch seats:', error);
    } finally {
      if (!silent) {
        set({ loading: false });
      }
    }
  },

  registerSeat: async (data) => {
    try {
      const response = await fetch('/api/seats', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (result.success) {
        // 등록 성공 시 먼저 노선/호차/방향 업데이트
        set({
          mySessionId: result.data.sessionId,
          selectedLine: data.lineId,
          selectedCar: data.carNumber,
          selectedDirection: data.direction,
        });

        // 로컬 스토리지에 저장 (페이지 새로고침 대비)
        localStorage.setItem('mySessionId', result.data.sessionId);
        localStorage.setItem('selectedLine', data.lineId);
        localStorage.setItem('selectedCar', String(data.carNumber));
        localStorage.setItem('selectedDirection', data.direction);

        // 좌석 목록 새로고침 (업데이트된 노선/호차/방향 기준) - await로 완료 대기
        await get().fetchSeats();
      } else {
        throw new Error(result.error || 'Registration failed');
      }
    } catch (error) {
      console.error('Failed to register seat:', error);
      throw error;
    }
  },

  deleteSeat: async (sessionId) => {
    try {
      const response = await fetch(`/api/seats/${sessionId}`, {
        method: 'DELETE',
      });

      // 먼저 로컬 상태 정리 (API 성공/실패와 관계없이)
      set({ mySessionId: null });
      localStorage.removeItem('mySessionId');

      // 로컬에서 해당 좌석 즉시 제거 (UI 즉시 반영)
      const { seats } = get();
      set({ seats: seats.filter(s => s.sessionId !== sessionId) });

      // 서버 데이터와 동기화를 위해 새로고침
      await get().fetchSeats();

      if (!response.ok) {
        console.warn('Server delete may have failed, but local state cleared');
      }
    } catch (error) {
      console.error('Failed to delete seat:', error);
      // 에러가 발생해도 로컬 상태는 정리됨
    }
  },

  updateMyLocation: async (currentStation: string) => {
    const { mySessionId } = get();
    if (!mySessionId) return;

    try {
      await fetch(`/api/seats/${mySessionId}/location`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentStation }),
      });
    } catch (error) {
      console.error('Failed to update location:', error);
    }
  },

  reserveSeat: async (sessionId: string) => {
    try {
      const response = await fetch(`/api/seats/${sessionId}/reserve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });

      if (response.ok) {
        // 좌석 목록 새로고침
        get().fetchSeats();
      }
    } catch (error) {
      console.error('Failed to reserve seat:', error);
    }
  },

  thankSeat: async (sessionId: string) => {
    try {
      const response = await fetch(`/api/seats/${sessionId}/thanks`, {
        method: 'POST',
      });

      if (response.ok) {
        // 좌석 목록 새로고침
        get().fetchSeats();
      }
    } catch (error) {
      console.error('Failed to thank seat:', error);
    }
  },
}));
