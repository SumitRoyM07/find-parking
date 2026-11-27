import React, { useEffect, useState } from 'react'

import ParkingCard from './ParkingCard'
import Title from './Title'
import { useNavigate } from 'react-router-dom'
import { useAppContext } from '../conext/AppContext'

const RecommendedParkings = () => {

    const {spots, searchedCities} =useAppContext();
    const [recommended, setRecommended] = useState([]);   

    const filterParkings=()=>{
        const filterParkings= spots.slice().filter( spot => searchedCities.includes(spot.parking.city));
        setRecommended(filterParkings);
    }

    useEffect(()=>{
        filterParkings()
    },[spots, searchedCities])
    
    return recommended.length > 0 && (
        <div className='flex flex-col items-center px-6 md:px-16 lg:px-24 bg-slate-50 py-20'>
            <Title title='Recommended Parkings' subTitle='Discover our handpicked selection of exceptional parking spots around the city.'/>
            
            <div className='flex flex-wrap items-center justify-center gap-6 mt-20'>
                {recommended.slice(0, 4).map((spot,index) => (
                    <ParkingCard key={spot._id} spot={spot} index={index} />
                ))}
            </div>
            
        </div>
    )
}

export default RecommendedParkings