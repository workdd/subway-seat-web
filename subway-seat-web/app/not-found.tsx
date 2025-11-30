import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="text-center">
        <div className="text-6xl mb-4">🚇</div>
        <h2 className="text-xl font-bold text-gray-800 mb-2">
          페이지를 찾을 수 없어요
        </h2>
        <p className="text-gray-600 mb-6">
          열차가 다른 곳으로 갔나봐요
        </p>
        <Link
          href="/"
          className="px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition inline-block"
        >
          홈으로 돌아가기
        </Link>
      </div>
    </div>
  );
}
