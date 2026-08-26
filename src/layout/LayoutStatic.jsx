import { Outlet, useNavigate } from "react-router-dom";
import { useEffect } from "react";
import { showToken } from "store/slices/uniqueSlice";
import { useSelector } from "react-redux";

const LayoutStatic = () => {
  const navigate = useNavigate();
  const token = useSelector(showToken);

  useEffect(() => {
    if (token) {
      navigate("/dashboard");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (token) return null;

  return <Outlet />;
};

export default LayoutStatic;
