import React from 'react'

interface NewCollectionCardProps {
    title: string;
    imageURL : string
}

const NewCollectionCard = ({title , imageURL} : NewCollectionCardProps) => {
  return (
    <div className="flex flex-col items-center space-y-2 px-3">
      <div className="w-28 h-28 sm:w-32 sm:h-32 lg:w-36 lg:h-36 rounded-full bg-white border border-gray-200 shadow-sm flex items-center justify-center overflow-hidden">
        <img
          src={imageURL}
          alt={title}
          className="w-24 h-24 sm:w-28 sm:h-28 object-contain"
        />
      </div>
      <h3 className="text-sm sm:text-base text-center text-gray-700">{title}</h3>
    </div>
  )
}

export default NewCollectionCard