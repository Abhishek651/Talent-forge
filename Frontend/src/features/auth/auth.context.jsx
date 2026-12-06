import { createContext, useState, useEffect } from "react";
import { getMe } from "./services/auth.api";
import { toast } from "sonner";
/*
 Step 1: Create a Context
This is like a global storage box where we will store auth data (user info)
*/
export const AuthContext = createContext();

/*
 Step 2: Create a Provider Component
This component will wrap our app and provide data to all children
*/
export const AuthProvider = ({ children }) => {

  /*
   Step 3: Create State
  */
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);


    //getting logged in user on refresh
    // getMe func => auth.api => backend getMe func run => token verify from cookies => 
    // check user in db => return user => setUser runs => loading false => UI renders
    // Run auth check once at app start (Provider).
    // Putting it in hook would trigger multiple API calls per component usage.
  useEffect(()=>{
    const getAndSetUser = async () => {
        try {
          setLoading(true)
            const data = await getMe();
            console.log(data)
            setLoading(false)
            setUser(data.user);
        } catch (err) {
            setUser(null);
        } finally {
            setLoading(false);
        }
    }
    getAndSetUser();
  },[])

  // A request answered with 401 means the session cookie expired or was
  // removed. Drop the stale user so <Protected> redirects to /login instead of
  // leaving pages that silently fail (e.g. "View Report" showing an error).
  useEffect(() => {
    const handleUnauthorized = () => {
      setUser(null);
      toast.error("Your session has expired. Please log in again.");
    };

    window.addEventListener("auth:unauthorized", handleUnauthorized);
    return () =>
      window.removeEventListener("auth:unauthorized", handleUnauthorized);
  }, []);
 

  /*
   Step 4: Provide values to entire app

  value={{...}} → data we want to share globally

  children → VERY IMPORTANT
  It renders all components wrapped inside AuthProvider

  Without children:
  App will not render
  Context will not work
  */
  return (
    <AuthContext.Provider value={{ user, setUser, loading, setLoading,error, setError }}>
      {children}
    </AuthContext.Provider>
  );
};