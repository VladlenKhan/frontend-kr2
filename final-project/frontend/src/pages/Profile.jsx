import { useEffect, useState } from 'react';
import { getProfile } from '../api/api';
import { useNavigate } from 'react-router-dom';

export default function Profile() {
    const [user, setUser] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        getProfile().then(res => {
            if (res.error) navigate('/login');
            else setUser(res);
        });
    }, [navigate]);

    if (!user) return <p>Loading...</p>;

    return (
        <div className="profile">
            <h1>Profile</h1>
            <pre>{JSON.stringify(user, null, 2)}</pre>
        </div>
    );
}