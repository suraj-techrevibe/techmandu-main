import { BuildingOfficeIcon } from "@heroicons/react/24/outline"
import { Link } from "@remix-run/react"
import { DataFunctionArgs, json } from "@remix-run/server-runtime"
import { withZod } from "@remix-validated-form/with-zod"
import { UserPlusIcon } from "lucide-react"
import { ValidatedForm, validationError } from "remix-validated-form"
import { z } from "zod"
import { ValidatedInput } from "~/components/Input"

// export async function action({request} : DataFunctionArgs) {
//     const body = await request.formData();
//     const result = await validator.validate(body);
//     if (result.error) {
//         return validationError(result.error);
//     }

//     const { bussinessName, bussinessRegistrationNumber, ownerName, address, phoneNumber, email, panNumber } = result.data;

//     const res = await registerSellerAccount({ bussinessName, bussinessRegistrationNumber, ownerName, address, phoneNumber, email, panNumber }, { request });

//     if (res.__typename !== "Success") {
//         return json(res, { status: 401 });
//     }

//     return json(res);

// }

const validator = withZod(
    z.object({
        bussinessName: z.string().min(1, { message: "Business name is required" }),
        bussinessRegistrationNumber: z.string().min(1, { message: "Business registration number is required" }),
        ownerName: z.string().min(1, { message: "Owner name is required" }),
        address: z.string().min(1, { message: "Address is required" }),
        phoneNumber: z.string().min(1, { message: "Phone number is required" }),
        email: z.string().email({ message: "Invalid email address" }),
        panNumber: z.string().min(1, { message: "PAN number is required" }),
    })
)

const SellerRegistrationForm = () => {
    return (
        <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl mx-auto">
                {/* Header Section */}
                <div className="text-center mb-8">
                    <div className="mx-auto h-16 w-16 flex items-center justify-center rounded-full bg-blue-100 mb-4">
                        <BuildingOfficeIcon className="h-8 w-8 text-blue-600" />
                    </div>
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">
                        Become a Seller
                    </h1>
                </div>

                {/* Form Card */}
                <div className="bg-white shadow-lg rounded-lg p-8">
                    <ValidatedForm
                        id="sellerRegistrationForm"
                        validator={validator}
                        method="post"
                        className="space-y-6"
                    >
                        {/* Business Information Section */}
                        <div className="border-b border-gray-200 pb-6">
                            <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
                                <BuildingOfficeIcon className="h-5 w-5 mr-2 text-gray-600" />
                                Business Information
                            </h3>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="md:col-span-2">
                                    <ValidatedInput
                                        label="Business Name"
                                        name="bussinessName"
                                        required
                                        autoComplete="organization"
                                    />
                                </div>

                                <ValidatedInput
                                    label="Business Registration Number"
                                    name="bussinessRegistrationNumber"
                                    required
                                    autoComplete="off"
                                />

                                <ValidatedInput
                                    label="PAN Number"
                                    name="panNumber"
                                    required
                                    autoComplete="off"
                                />
                            </div>
                        </div>

                        {/* Contact Information Section */}
                        <div className="border-b border-gray-200 pb-6">
                            <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
                                <UserPlusIcon className="h-5 w-5 mr-2 text-gray-600" />
                                Contact Information
                            </h3>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <ValidatedInput
                                    label="Owner Name"
                                    name="ownerName"
                                    required
                                    autoComplete="name"
                                />

                                <ValidatedInput
                                    label="Phone Number"
                                    name="phoneNumber"
                                    type="tel"
                                    required
                                    autoComplete="tel"
                                />

                                <div className="md:col-span-2">
                                    <ValidatedInput
                                        label="Email Address"
                                        name="email"
                                        type="email"
                                        required
                                        autoComplete="email"
                                    />
                                </div>

                                <div className="md:col-span-2">
                                    <ValidatedInput
                                        label="Business Address"
                                        name="address"
                                        required
                                        autoComplete="street-address"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Terms and Conditions */}
                        <div className="bg-gray-50 p-4 rounded-lg">
                            <p className="text-sm text-gray-600 mb-2">
                                By registering as a seller, you agree to our{' '}
                                <Link to="/terms" className="text-blue-600 hover:text-blue-800 underline">
                                    Terms of Service
                                </Link>{' '}
                                and{' '}
                                <Link to="/privacy" className="text-blue-600 hover:text-blue-800 underline">
                                    Privacy Policy
                                </Link>
                                .
                            </p>
                        </div>

                        {/* Submit Button */}
                        <div className="pt-6">
                            <button
                                type="submit"
                                className="w-full flex justify-center items-center px-6 py-3 border border-transparent text-base font-medium rounded-lg text-white bg-primary2 hover:bg-orange-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors duration-200"
                            >
                                <UserPlusIcon className="h-5 w-5 mr-2" />
                                Register as Seller
                            </button>
                        </div>

                    </ValidatedForm>
                </div>

                {/* Help Section */}
                <div className="mt-8 text-center">
                    <p className="text-sm text-gray-500">
                        Need help with registration?{' '}
                        <Link to="/support" className="text-blue-600 hover:text-blue-800">
                            Contact Support
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    )
}
export default SellerRegistrationForm