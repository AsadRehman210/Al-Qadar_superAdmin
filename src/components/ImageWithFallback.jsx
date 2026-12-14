import { useState, useEffect } from "react";
import FallBackAvatar from "assets/images/avatar.png";

const ImageWithFallback = ({
  src,
  alt = "Al-Qadar Super Admin",
  className = "",
  isSimple,
  fontSize = 0.43,
  bold = false,
  fallbackSrc = `https://ui-avatars.com/api/?name=${alt}&length=${
    alt?.split(" ")?.length
  }&color=#9ad9cd&background=f0ebfa&font-size=${fontSize}&bold=${bold}`,
  ...props
}) => {
  const [imgSrc, setImgSrc] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (src) {
      setIsLoading(true);
      setImgSrc(src);
    } else {
      setImgSrc(isSimple ? FallBackAvatar : fallbackSrc);
    }
  }, [src, isSimple, fallbackSrc]);

  const handleError = () => {
    setImgSrc(isSimple ? FallBackAvatar : fallbackSrc);
    setIsLoading(false);
  };

  const handleLoad = () => setIsLoading(false);

  return (
    <div className={`relative ${isLoading ? className : ""}`}>
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-100 animate-pulse">
          <div className="w-6 h-6 border-2 border-gray-300 border-t-blue-500 rounded-full animate-spin"></div>
        </div>
      )}
      <img
        src={imgSrc || undefined}
        alt={alt}
        className={className}
        onLoad={handleLoad}
        onError={handleError}
        {...props}
      />
    </div>
  );
};

export default ImageWithFallback;
