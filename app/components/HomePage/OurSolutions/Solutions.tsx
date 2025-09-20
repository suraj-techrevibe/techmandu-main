import { ArrowRightCircleIcon } from '@heroicons/react/24/outline'

const services = [
  {
    title: "Mobile App Development",
    icon: "/assets/svgs/mobile_app_dev.svg",
  },
  {
    title: "E-commerce Development",
    icon: "/assets/svgs/ecommerce_development.svg",
  },
  {
    title: "Website Design",
    icon: "/assets/svgs/website_design.svg",
  },
  {
    title: "Software Development",
    icon: "/assets/svgs/software_development.svg",
  },
  {
    title: "Cloud & DevOps",
    icon: "/assets/svgs/cloud_devops.svg",
  },
  {
    title: "Digital Marketing",
    icon: "/assets/svgs/digital_marketing.svg",
  },
]

const Solutions = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-16">
      {/* Header Section */}
      <div className="text-center mb-8 sm:mb-12">
        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-primary2 mb-4 sm:mb-6">Our IT Solutions</h1>
        <p className="text-gray-600 text-sm sm:text-base lg:text-lg max-w-xl lg:max-w-2xl mx-auto px-4 sm:px-0">
          Lorem ipsum dolor sit amet, consectetur adipiscing elit. Maecenas varius tortor nibh, sit amet tempor nibh
          fimbus et. Aenean eu enim justo. Vestibulum aliquam. Lorem ipsum dolor sit amet, consectetur adipiscing elit.
        </p>
      </div>

      {/* Divider */}
      <div className="border-t border-gray-300 my-6 sm:my-8 lg:my-10"></div>

      {/* Services Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8 mb-8 sm:mb-12 lg:mb-16">
        {services.map((service, index) => (
          <div key={index} className="p-4 sm:p-6 hover:bg-gray-50 rounded-lg transition-colors">
            <div className="flex flex-col sm:flex-row items-start sm:items-center mb-3 sm:mb-4">
              <img src={service.icon} alt={service.title} className="h-8 w-8 sm:h-10 sm:w-10 mb-2 sm:mb-0 sm:mr-4 flex-shrink-0" />
              <h2 className="text-lg sm:text-xl font-semibold text-gray-900">{service.title}</h2>
            </div>
            <p className="text-gray-600 text-sm sm:text-base">
              Lorem ipsum dolor sit amet consectetur adipisicing elit. Quisquam, quod.
            </p>
          </div>
        ))}
      </div>

      {/* Divider */}
      <div className="border-t border-gray-300 my-6 sm:my-8 lg:my-10"></div>

      {/* CTA Section */}
      <div className="flex flex-col sm:flex-row justify-center items-center gap-4 sm:gap-6 mt-8 sm:mt-12 px-4 sm:px-0">
        <button className="flex items-center justify-center gap-2 bg-primary hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-colors w-full sm:w-auto">
          Get a Quote <ArrowRightCircleIcon className="h-4 w-4 sm:h-5 sm:w-5" />
        </button>
        <button className="flex items-center justify-center gap-2 border border-gray-300 hover:bg-gray-100 text-gray-700 px-6 py-3 rounded-lg font-medium transition-colors w-full sm:w-auto">
          Learn more
        </button>
      </div>
    </div>
  )
}

export default Solutions