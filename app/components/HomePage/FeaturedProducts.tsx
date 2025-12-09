import { Link } from '@remix-run/react'
import { ChevronRight } from 'lucide-react'
import React from 'react'

const FeaturedProducts = () => {
    return (
        <div>
            <div>
                <h2>Featured Products</h2>
                <button> <Link to="/search"> View All <ChevronRight /></Link></button>
            </div>
            <div>
                
            </div>
        </div>
    )
}

export default FeaturedProducts