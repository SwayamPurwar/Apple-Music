import React, { useEffect, useState } from 'react'
import axios from 'axios'
import { useNavigate } from 'react-router-dom'


const Protected = ({ children }) => {
    const navigate = useNavigate();
    const [authorized, setAuthorized] = useState(false);
    useEffect(() => {
       axios.get(`${import.meta.env.VITE_API_URL}/auth/me`, {
            withCredentials: true
        })
            .then(() => setAuthorized(true))
            .catch(() => {
                navigate("/login")  // Redirect to login if not authenticated
            })

    }, [navigate])
    return authorized ? children : null
}

export default Protected
