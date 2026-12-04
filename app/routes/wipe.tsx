
import { useEffect } from "react";
import { useNavigate } from "react-router";

const WipeApp = () => {
    const navigate = useNavigate();

    useEffect(() => {
        navigate("/", { replace: true });
    }, [navigate]);

    return <div>Redirecting...</div>;
};

export default WipeApp;
