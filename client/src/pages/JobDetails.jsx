import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { compareAsc, format } from "date-fns";
import { useContext, useEffect, useState } from "react";

import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { useNavigate, useParams } from "react-router-dom";
import { AuthContext } from "../providers/AuthProvider";
import toast from "react-hot-toast";

const JobDetails = () => {
  const navigate = useNavigate();
  const [startDate, setStartDate] = useState(new Date());

  const { id } = useParams();
  // console.log(id);

  // dynamic id data
  const { data: post } = useQuery({
    queryKey: ["dynamic data"],
    queryFn: async () => {
      const { data } = await axios.get(
        `${import.meta.env.VITE_BASE_URL}/post/${id}`
      );
      return data;
    },
  });
  // console.log(post);

  // Place a bid section
  const { user } = useContext(AuthContext);
  const handleBid = async(e) => {
    e.preventDefault();
    const form = e.target;
    const price = form.price.value;
    const email = form.email.value;
    const comment = form.comment.value;
    const deadline = startDate;
    const jobIds = post?._id;
    const category = post?.category;
    const buyer = post?.buyer?.email;

    const bids = { price, email, comment , deadline, jobIds, category, status: 'pending', buyer};
    // do not same user myself job post bid validated
    if(post?.buyer?.email === user?.email) return toast.error('You are a job post owner !!')

    // 1.price range validation
    if (price > parseInt(post?.maxPrice))
      return toast.error("The price is over the job post");
    // 2.deadline Over cross validation
    if (compareAsc(new Date(), new Date(post?.deadline)) === 1)
      return toast.error("The deadline Over !!");
    // 3.deadline over cross validation
    if (compareAsc(new Date(startDate), new Date(post?.deadline)) === 1)
      return toast.error("The deadline is job post deadline over");
    // 3. post deadline before apply
    if (compareAsc(new Date(startDate), new Date(post?.jobPostDeadline)) === -1)
      return toast.error(
        "The job post was posted after the job application date !!"
      );

      // add the bid details database store
      try{
        const res = await axios.post(`${import.meta.env.VITE_BASE_URL}/bids`, bids);
        if(res?.data?.insertedId){
          toast.success('The bid has been successful');
          navigate('/my-bids');
          form.reset();
        }
        // console.log(res.data)
      }catch(err) {
        // console.log(err)
        toast.error(`${err?.response?.data?.error}`)
      }
  };

  // console.log(post?.deadline);
  // console.log(new Date());

  // if post date today date over so false
  const [date, setDate] = useState(true);

  useEffect(() => {
    if (post?.deadline) {
      if (new Date() > new Date(post?.deadline)) {
        setDate(false);
      } else {
        setDate(true);
      }
    }
  }, [post?.deadline]);

  return (
    <div className="flex flex-col md:flex-row justify-around gap-5  items-center min-h-[calc(100vh-306px)] md:max-w-screen-xl mx-auto ">
      {/* Job Details */}
      <div className="flex-1  px-4 py-7 bg-white rounded-md shadow-md md:min-h-[350px]">
        <div className="flex items-center justify-between">
          {post?.deadline && (
            <span className="text-sm font-light text-gray-800 ">
              Deadline: {format(new Date(post?.deadline), "P")}
            </span>
          )}
          <div>
            <div className="px-4 py-1 text-xs text-blue-800 uppercase bg-blue-200 rounded-full ">
              {post?.category}
            </div>
            <div className="px-4 py-1 text-sm">
              {post?.jobPostDeadline && (
                <span>
                  {" "}
                  Post Date : {format(new Date(post?.jobPostDeadline), "P")}
                </span>
              )}
            </div>
          </div>
        </div>

        <div>
          <h1 className="mt-2 text-3xl font-semibold text-gray-800 ">
            {post?.category}
          </h1>

          <p className="mt-2 text-lg text-gray-600 ">{post?.description}</p>
          <p className="mt-6 text-sm font-bold text-gray-600 ">
            Buyer Details:
          </p>
          <div className="flex items-center gap-5">
            <div>
              <p className="mt-2 text-sm  text-gray-600 ">
                Name: {post?.buyer?.name}
              </p>
              <p className="mt-2 text-sm  text-gray-600 ">
                Email: {post?.buyer?.email}
              </p>
            </div>
            <div className="rounded-full object-cover overflow-hidden w-14 h-14">
              <img src={post?.buyer?.photo} alt="" />
            </div>
          </div>
          <p className="mt-6 text-lg font-bold text-gray-600 ">
            Range: ${post?.minPrice} - ${post?.maxPrice}
          </p>
        </div>
      </div>
      {/* Place A Bid Form */}
      <section className="p-6 w-full  bg-white rounded-md shadow-md flex-1 md:min-h-[350px]">
        <h2 className="text-lg font-semibold text-gray-700 capitalize ">
          Place A Bid
        </h2>

        <form onSubmit={handleBid}>
          <div className="grid grid-cols-1 gap-6 mt-4 sm:grid-cols-2">
            <div>
              <label className="text-gray-700 " htmlFor="price">
                Price
              </label>
              <input
                id="price"
                type="text"
                name="price"
                required
                className="block w-full px-4 py-2 mt-2 text-gray-700 bg-white border border-gray-200 rounded-md   focus:border-blue-400 focus:ring-blue-300 focus:ring-opacity-40  focus:outline-none focus:ring"
              />
            </div>

            <div>
              <label className="text-gray-700 " htmlFor="emailAddress">
                Email Address
              </label>
              <input
                id="emailAddress"
                type="email"
                name="email"
                defaultValue={user?.email}
                disabled
                className="block w-full px-4 py-2 mt-2 text-gray-700 bg-white border border-gray-200 rounded-md   focus:border-blue-400 focus:ring-blue-300 focus:ring-opacity-40  focus:outline-none focus:ring"
              />
            </div>

            <div>
              <label className="text-gray-700 " htmlFor="comment">
                Comment
              </label>
              <input
                id="comment"
                name="comment"
                type="text"
                className="block w-full px-4 py-2 mt-2 text-gray-700 bg-white border border-gray-200 rounded-md   focus:border-blue-400 focus:ring-blue-300 focus:ring-opacity-40  focus:outline-none focus:ring"
              />
            </div>
            <div className="flex flex-col gap-2 ">
              <label className="text-gray-700">Deadline</label>

              {/* Date Picker Input Field */}
              <DatePicker
                className="border p-2 rounded-md"
                selected={startDate}
                onChange={(date) => setStartDate(date)}
              />
            </div>
          </div>

          <div className="flex justify-center mt-6">
            {date ? (
              <>
                {" "}
                <button
                  type="submit"
                  className="px-8 py-2.5 leading-5 text-white transition-colors duration-300 transform bg-gray-700 rounded-md hover:bg-gray-600 focus:outline-none focus:bg-gray-600"
                >
                  Place Bid
                </button>
              </>
            ) : (
              <>
                {" "}
                <p className="px-8 py-2.5 text-red-500 leading-5">
                  Deadline is over !!
                </p>
              </>
            )}
          </div>
        </form>
      </section>
    </div>
  );
};

export default JobDetails;
