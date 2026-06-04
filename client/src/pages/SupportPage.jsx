import React, { useEffect, useState } from 'react';
import { apiFetch } from '../api/client';
import DonationShop from '../components/DonationShop';
import '../styles/shop.css';

const SupportPage = () => {
    const [site, setSite] = useState(null);

    useEffect(() => {
        apiFetch('/api/public/site')
            .then((res) => setSite(res.site))
            .catch(() => {});
    }, []);

    return (
        <DonationShop donateUrl={site?.donateUrl} />
    );
};

export default SupportPage;
