import axios from 'axios';
import { createContext, useContext, useEffect, useState } from 'react';
import { useNavigate } from "react-router-dom";
import { useUser, useAuth } from "@clerk/react";
import { toast } from 'react-hot-toast';

axios.defaults.baseURL = import.meta.env.VITE_BACKEND_URL;

const AppContext = createContext();

export const AppProvider = ({ children }) => {

    const currency = import.meta.env.VITE_CURRENCY || "₹";
    const navigate = useNavigate();
    const { user } = useUser();
    const { getToken } = useAuth();

    const [isOwner, setIsOwner] = useState(false);
    const [showParkingReg, setShowParkingReg] = useState(false);
    const [searchedCities, setSearchedCities] = useState([]);
    const [spots, setSpots] = useState([]);

    const fetchSpots = async () => {
        try {
            const { data } = await axios.get('/api/spots');
            if (data.success) {
                setSpots(data.spots);
            } else {
                toast.error(data.message);
            }
        } catch (error) {
            toast.error(error.message);
        }
    };

    const fetchUser = async (retries = 3) => {
        try {
            const { data } = await axios.get('/api/user', {
                headers: { Authorization: `Bearer ${await getToken()}` },
            });
            console.log("fetchUser response:", data);   // temporary
            if (data.success) {
                setIsOwner(data.role === "parkingOwner");
                setSearchedCities(data.recentSearchedCities || []);
            } else if (retries > 0) {
                // retry after 5 seconds, at most 3 times
                setTimeout(() => fetchUser(retries - 1), 5000);
            }
        } catch (error) {
            toast.error(error.message);
        }
    };

    useEffect(() => {
        if (user) fetchUser();
    }, [user]);

    useEffect(() => {
        fetchSpots();
    }, []);

    const value = {
        currency, navigate, user, getToken, isOwner, setIsOwner, axios,
        showParkingReg, setShowParkingReg,
        searchedCities, setSearchedCities,
        spots, setSpots,
    };

    return (
        <AppContext.Provider value={value}>
            {children}
        </AppContext.Provider>
    );
};

export const useAppContext = () => useContext(AppContext);