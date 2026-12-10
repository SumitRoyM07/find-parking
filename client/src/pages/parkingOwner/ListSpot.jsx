import React, { useEffect, useState } from 'react'
import Title from '../../components/Title'
import { useAppContext } from '../../conext/AppContext'
import toast from 'react-hot-toast'

const ListRoom = () => {
  const [spots, setSpots] = useState([])
  const { axios, getToken, user, currency } = useAppContext()

  // fetch spots of the parking owner
  const fetchSpots = async () => {
    try {
      const { data } = await axios.get('/api/spots/owner', { headers: { Authorization: `Bearer ${await getToken()}` } })

      if (data.success) {
        setSpots(data.spots)
      } else {
        toast.error(data.message)
      }
    } catch (error) {
      toast.error(error.message)
    }
  }

  // Toggle Availability of the spot
  const toggleAvailability = async (spotId) => {
    try {
      const { data } = await axios.post('/api/spots/toggle-availability', { spotId }, { headers: { Authorization: `Bearer ${await getToken()}` } })
      if (data.success) {
        toast.success(data.message)
        fetchSpots()
      } else {
        toast.error(data.message)
      }
    } catch (error) {
      toast.error(error.message)
    }
  }

  useEffect(() => {
    if (user) {
      fetchSpots()
    }
  }, [user])
  return (
    <div>
      <Title align='left' font='outfit' title='Spot Listings' subTitle='View, edit, or manage all listed spots. Keep the information upto-date to provide the best experience for user.' />
      <p className='text-gray-500 mt-8'>All Spots</p>

      <div className='w-full max-w-3xl text-left border border-gray-300 rounded-lg max-h-80 mt-3 overflow-y-scroll'>
        <table className='w-full'>
          <thead className='bg-gray-50'>
            <tr>
              <th className='py-3 px-4 text-gray-800 font-medium'>Spot Type</th>

              <th className='py-3 px-4 text-gray-800 font-medium'>Price/Day</th>
              <th className='py-3 px-4 text-center text-gray-800 font-medium'>Actions</th>
            </tr>
          </thead>
          <tbody className='text-sm'>
            {
              spots.map((item, index) => (
                <tr key={index}>
                  <td className='py-3 px-4 text-gray-700 border-t border-gray-300'>
                    {item.spotType}
                  </td>
                  <td className='py-3 px-4 text-gray-700 border-t border-gray-300'>
                    {currency} {item.pricePerDay}
                  </td>
                  <td className='py-3 px-4 text-center border-t border-gray-300 text-sm text-red-500'>
                    <label className='relative inline-flex items-center cursor-pointer text-gray-900 gap-3'>
                      <input onChange={() => toggleAvailability(item._id)} type="checkbox" className='sr-only peer' checked={item.isAvailable} />
                      <div className='w-12 h-7 bg-slate-300 rounded-full peer peer-checked:bg-blue-600 transition-colors duration-200'></div>
                      <span className='dot absolute left-1 top-1 w-5 h-5 bg-white rounded-full transition-transform duration-200 ease-in-out peer-checked:translate-x-5'></span>
                    </label>
                  </td>
                </tr>
              ))
            }

          </tbody>
        </table>

      </div>
    </div>
  )
}

export default ListRoom