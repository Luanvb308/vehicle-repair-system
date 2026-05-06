'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { CheckCircle, XCircle, Home, ShoppingBag, Loader2 } from 'lucide-react';
import Link from 'next/link';

function PaymentResultContent() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const [status, setStatus] = useState('processing');
    const [message, setMessage] = useState('');
    const [orderInfo, setOrderInfo] = useState('');

    useEffect(() => {
        // Lấy các tham số trả về từ MoMo qua URL query params
        // Ví dụ: ?resultCode=0&message=Success&orderInfo=...
        const resultCode = searchParams.get('resultCode');
        const msg = searchParams.get('message');
        const info = searchParams.get('orderInfo');

        if (resultCode !== null) {
            if (resultCode === '0') {
                setStatus('success');
                setMessage('Giao dịch thành công!');
                setOrderInfo(info || 'Cảm ơn bạn đã mua sắm tại FixNow.');
            } else {
                setStatus('failed');
                setMessage(msg || 'Giao dịch thất bại hoặc đã bị hủy.');
            }
        } else {
            // Không có params, có thể người dùng truy cập trực tiếp
            setStatus('failed');
            setMessage('Không tìm thấy thông tin giao dịch.');
        }
    }, [searchParams]);

    if (status === 'processing') {
        return (
            <div className="flex flex-col items-center justify-center py-32">
                <Loader2 className="w-16 h-16 text-primary-500 animate-spin mb-6" />
                <h2 className="text-2xl font-bold text-slate-800 animate-pulse">Đang xử lý kết quả...</h2>
            </div>
        );
    }

    return (
        <div className="flex flex-col items-center justify-center py-20 px-4">
            <div className="max-w-md w-full glass-panel rounded-3xl p-8 text-center shadow-2xl relative overflow-hidden">
                {/* Background Decoration */}
                <div className={`absolute -top-32 -left-32 w-64 h-64 rounded-full opacity-10 filter blur-3xl ${status === 'success' ? 'bg-green-500' : 'bg-red-500'}`}></div>
                <div className={`absolute -bottom-32 -right-32 w-64 h-64 rounded-full opacity-10 filter blur-3xl ${status === 'success' ? 'bg-green-500' : 'bg-red-500'}`}></div>

                <div className="relative z-10">
                    {status === 'success' ? (
                        <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-green-100 mb-6 shadow-inner">
                            <CheckCircle className="h-12 w-12 text-green-600" aria-hidden="true" />
                        </div>
                    ) : (
                        <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-red-100 mb-6 shadow-inner">
                            <XCircle className="h-12 w-12 text-red-600" aria-hidden="true" />
                        </div>
                    )}

                    <h2 className={`text-3xl font-extrabold mb-4 ${status === 'success' ? 'text-green-700' : 'text-red-700'}`}>
                        {status === 'success' ? 'Thanh toán thành công' : 'Thanh toán thất bại'}
                    </h2>
                    
                    <p className="text-slate-600 mb-2 font-medium">{message}</p>
                    {status === 'success' && orderInfo && (
                        <div className="mt-4 p-4 bg-slate-50 rounded-xl border border-slate-100 text-sm text-slate-700 text-left">
                            <p className="font-semibold mb-1 text-slate-900">Chi tiết đơn hàng:</p>
                            <p className="italic">{orderInfo}</p>
                        </div>
                    )}

                    <div className="mt-10 flex flex-col space-y-3">
                        {status === 'success' ? (
                            <Link 
                                href="/parts" 
                                className="w-full flex items-center justify-center space-x-2 bg-primary-600 text-white font-bold py-3.5 px-4 rounded-xl hover:bg-primary-700 transition-all shadow-md active:scale-95"
                            >
                                <ShoppingBag size={20} />
                                <span>Tiếp tục mua sắm</span>
                            </Link>
                        ) : (
                            <Link 
                                href="/cart"
                                className="w-full flex items-center justify-center space-x-2 bg-accent-500 text-slate-900 font-bold py-3.5 px-4 rounded-xl hover:bg-accent-600 transition-all shadow-md active:scale-95"
                            >
                                <ShoppingBag size={20} />
                                <span>Thử lại với Giỏ hàng</span>
                            </Link>
                        )}
                        <Link 
                            href="/" 
                            className="w-full flex items-center justify-center space-x-2 bg-white text-slate-700 font-semibold py-3.5 px-4 rounded-xl border border-slate-200 hover:bg-slate-50 transition-all active:scale-95"
                        >
                            <Home size={20} />
                            <span>Về trang chủ</span>
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default function PaymentResultPage() {
    return (
        <div className="min-h-screen bg-transparent pt-10">
            <Suspense fallback={
                <div className="flex flex-col items-center justify-center py-32">
                    <Loader2 className="w-16 h-16 text-primary-500 animate-spin" />
                </div>
            }>
                <PaymentResultContent />
            </Suspense>
        </div>
    );
}
