'use client';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="text-center">
        <div className="text-6xl mb-4">😵</div>
        <h2 className="text-xl font-bold text-gray-800 mb-2">
          문제가 발생했어요
        </h2>
        <p className="text-gray-600 mb-6">
          잠시 후 다시 시도해주세요
        </p>
        <button
          onClick={reset}
          className="px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition"
        >
          다시 시도
        </button>
      </div>
    </div>
  );
}
