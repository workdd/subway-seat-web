export default function Loading() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white flex items-center justify-center">
      <div className="text-center">
        <div className="animate-bounce text-6xl mb-4">🚇</div>
        <div className="animate-pulse text-xl text-gray-600">
          로딩 중...
        </div>
      </div>
    </div>
  );
}
