import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

const Index = () => {
  const navigate = useNavigate();
  useEffect(() => {
    const role = localStorage.getItem("ums_role");
    if (role) {
      navigate("/app/dashboard");
    } else {
      navigate("/auth/login");
    }
  }, [navigate]);
  return null;
};

export default Index;
