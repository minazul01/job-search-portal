/* eslint-disable no-unused-vars */

import { useEffect, useState } from "react";
import JobCard from "../components/JobCard";
import axios from "axios";

const AllJobs = () => {


  const [filter, setFilter] = useState("");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("");


  //  const { data: posts = [] , isLoading, refetch} = useQuery({
  //     queryKey: ["posts" , filter, sort],
  //     queryFn: async () => {
  //       const { data } = await axiosSecure.get(`/posts?filter=${filter}&search=${search}&sort=${sort}`);
  //       return data
  //     },
  //   });
  //   console.log(posts)
  // if(isLoading) return <LoadingSpinner />
  // reset btn work
  const [posts, setData] = useState([]);

  useEffect(() => {
  const fetchData = async () => {
    const { data } = await axios.get("https://jobs-search-rose.vercel.app/all-jobs", {
      params: { filter, search, sort },
    });
    setData(data);
  };
  fetchData();
}, [filter, search, sort]);
// console.log(posts)

  const handleReset = () => {
    setFilter("");
    setSearch("");
    setSort("");
  };

  // console.log(filter, search, sort);

  return (
    <div className="container px-6 py-10 mx-auto min-h-[calc(100vh-306px)] flex flex-col justify-between">
      <div>
        <div className="flex flex-col md:flex-row justify-center items-center gap-5 ">
          {/* Category by filter */}
          <div>
            <select
              name="category"
              id="category"
              className="border p-4 rounded-lg"
              onChange={(e) => setFilter(e.target.value)}
              value={filter}
            >
              <option value="">Filter By Category</option>
              <option value="Web Development">Web Development</option>
              <option value="Graphics Design">Graphics Design</option>
              <option value="Digital Marketing">Digital Marketing</option>
            </select>
          </div>
          {/* filter, search, ascending and descending form */}

          <div className="flex p-1 overflow-hidden border rounded-lg    focus-within:ring focus-within:ring-opacity-40 focus-within:border-blue-400 focus-within:ring-blue-300">
            <input
              className="px-6 py-2 text-gray-700 placeholder-gray-500 bg-white outline-none focus:placeholder-transparent"
              type="text"
              name="search"
              onChange={(e) => setSearch(e.target.value)}
              value={search}
              placeholder="Enter Job Title"
              aria-label="Enter Job Title"
            />

            <button
              onClick={handleReset}
              className="px-1 md:px-4 py-3 text-sm font-medium tracking-wider text-gray-100 uppercase transition-colors duration-300 transform bg-gray-700 rounded-md hover:bg-gray-600 focus:bg-gray-600 focus:outline-none"
            >
              Search
            </button>
          </div>
          {/* deadline by sort */}
          <div>
            <select
              name="category"
              id="category"
              onChange={(e) => setSort(e.target.value)}
              value={sort}
              className="border p-4 rounded-md"
            >
              <option value="">Sort By Deadline</option>
              <option value="dsc">Descending Order</option>
              <option value="asc">Ascending Order</option>
            </select>
          </div>
          <button onClick={handleReset} className="btn">
            Reset
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-4 gap-y-10 my-10">
          {posts?.map((post) => (
            <JobCard key={post?._id} data={post} />
          ))}
        </div>
      </div>
    </div>
  );
};

export default AllJobs;
