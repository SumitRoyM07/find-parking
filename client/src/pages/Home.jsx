import React from 'react'
import Hero from '../components/Hero'
import FeaturedDestination from '../components/FeaturedDestination'
import RecommendedParkings from '../components/RecommendedParkings'

const Home = () => {
  return (
    <>
        <Hero />
        <RecommendedParkings />
        <FeaturedDestination />
    </>
  )
}

export default Home