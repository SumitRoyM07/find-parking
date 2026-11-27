import React, { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { assets } from '../assets/assets'
import { useAppContext } from '../conext/AppContext'
import toast from 'react-hot-toast'



const SpotDetails = () => {
  const { id } = useParams();
  const { spots, getToken, axios, navigate }= useAppContext();
  const [spot, setSpot] = useState(null);
  const [mainImage, setMainImage] = useState(null);
  const [parkInDate, setParkInDate ] = useState(null);
  const [parkOutDate, setParkOutDate ] = useState(null);
  const [vehiclePlate, setVehiclePlate ] = useState('');
  const [isAvailable, setIsAvailable ] = useState(false);

  // Check if the spot is Available
  const checkAvailability= async()=>{
    try {
      // Check is the park-in date > park-out date
      if(parkInDate>=parkInDate){
        toast.error('Park-In Date should be less than Park-Out Date')
        return;
      }
      const {data}=await axios.post('/api/bookings/check-availability', {spot: id, parkInDate,parkOutDate})
      if(data.success){
        if(data.isAvailable){
          setIsAvailable(true)
          toast.success("Spot is available")
        }else{
          setIsAvailable(false)
          toast.error("Spot is not available")
        }
      }else{
        toast.error(data.message)
      }
    } catch (error) {
      toast.error(error.message)
    }
  }

  // onSubmitHandler function to Check Availability & book the spot
  const onSubmitHandler = async(e)=>{
    try {
      e.preventDefult();
      if(!isAvailable){
        return checkAvailability();
      }else{
        const {data}=await axios.post('/api/bookings/book', {room: id,parkInDate, parkOutDate, vehiclePlate, PaymentMethod: "Pay At Parking Spot"}, {headers: { Authorization: `Bearer ${await getToken()}`}})
        if(data.success){
          toast.success(data.message)
          navigate('/my-bookings')
          scrollTo(0, 0)
        }else{
          toast.error(data.message)
        }
      }

    } catch (error) {
      toast.error(error.message)
    }
  }

  useEffect(() => {
    const spot = spots.find(spot => spot._id === id)
    spot && setSpot(spot)
    spot && setMainImage(spot.images[0])
  }, [spots])

  return spot && (
    <div className='py-28 md:py-35 px-4 md:px-16 lg:px-24 xl:px-32'>
      {/* Spot Details */}
      <div className='flex flex-col md:flex-row items-start md:items-center gap-2'>
        <h1 className='text-3xl md:text-4xl font-playfair'>{spot.parking.name} <span className='font-inter text-sm'>({spot.spotType})</span></h1>
      </div>
      {/* Parking Spot Address */}
      <div className='flex items-center gap-1 text-gray-500 mt-2'>
        <img src={assets.locationIcon} alt="location-icon" />
        <span>{spot.parking.address}</span>
      </div>
      {/* Spot Image */}
      <div className='flex max-w-200 flex-col lg:flex-row mt-6 gap-6'>
        <img src={mainImage} alt="Spot Image" className='w-full rounded-xl shadow-lg object-cover' />
      </div>
      {/* Spot Highligts */}
      <div className='flex flex-col max-w-200 md:flex-row md:justify-between mt-10'>
        <div className='flex flex-col'>
          <h1 className='font-bold text-2xl font-playfair'>
            Experience Seamless, Secure Parking Like Never Before
          </h1>
          <div>

          </div>
        </div>
        {/* Spot Price */}
        <p className='font-medium text-2xl'>₹{spot.pricePerDay}/day</p>
      </div>
      
      {/* ParkIn ParkOut Form */}
      <form onSubmit={onSubmitHandler} className='flex flex-col md:flex-row items-start md:items-center justify-between bg-white shadow-[0px_0px_20px_rgba(0,0,0,0.15)] p-6 rounded-xl mx-auto mt-16 max-w-5xl'>
        
        <div className='flex flex-col flex-wrap md:flex-row items-start md:items-center gap-4 md:gap-10 text-gray-500'>
          
          <div>
                <div className='flex items-center gap-2'>
                  <img src={assets.calenderIcon} alt="" className='h-4' />
                  <label htmlFor="parkIn">Park in</label>
                </div>
                <input onChange={(e)=>setParkInDate(e.target.value)} min={new Date().toISOString.split('T')[0]}
                    id="parkIn"
                    type="date" placeholder='Park-In'
                    className="rounded border border-gray-200 px-3 py-1.5 mt-1.5 text-sm outline-none bg-white"
                    required
                />
            </div>

            <div>
                <div className='flex items-center gap-2'>
                  <img src={assets.calenderIcon} alt="" className='h-4' />
                  <label htmlFor="parkOut">Park out</label>
                </div>
                <input onChange={(e)=>setParkOutDate(e.target.value)} min={parkInDate} disabled={!parkInDate}
                    id="parkOut"
                    type="date" placeholder='Park-Out'
                    className="rounded border border-gray-200 px-3 py-1.5 mt-1.5 text-sm outline-none bg-white"
                    required
                />
            </div>

          <div className='flex flex-col'>
            <label htmlFor="vehiclePlate" className='font-medium'>
              Vehicle Plate
            </label>
              <input onChange={(e)=>setVehiclePlate(e.target.value)} value={vehiclePlate} type="text" id="vehiclePlate" placeholder='WB85CD8296' className='w-full rounded border border-gray-300 px-3 py-2 mt-1.5 outline-none' required/>
          </div>
        </div>
        <button type='submit' className='bg-primary hover:bg-primary-dull active:scale-95 transition-all text-white rounded-md max-md:w-full max-md:mt-6 md:px-25 py-3 md:py-4 text-base cursor-pointer'>
          {isAvailable ? "Book Now" : "Check Availability"}
        </button>
      </form>

    </div>
  )
}


export default SpotDetails