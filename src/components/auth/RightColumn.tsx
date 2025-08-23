import Image from "next/image";

export const RightColumn: React.FC = () => {
  return (
    <div className="hidden lg:flex lg:w-1/2 items-center justify-center bg-gradient-to-br from-[#C85A3F] to-[#A64A39] relative overflow-hidden">
      <div className="absolute inset-0 bg-black/10"></div>
      <div className="relative z-10 text-center">
        <div className="mb-8">
          <div className="w-48 h-48 mx-auto">
            <Image
              src="/logo/logo.png"
              alt="Gialo Logo"
              width={192}
              height={192}
              className="w-full h-full object-cover rounded-full shadow-2xl"
              priority
            />
          </div>
        </div>
        
        <p className="text-white/90 text-lg max-w-md mx-auto leading-relaxed">
          Nền tảng trò chuyện số 1 Việt Nam, giúp bạn tối ưu hóa giao tiếp và làm việc hiệu quả hơn.
        </p>
      </div>
    </div>
  );
};