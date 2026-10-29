'use client';

import axios, { endpoints } from 'src/utils/axios';

import { setSession } from './utils';
import { STORAGE_KEY } from './constant';

/** **************************************
 * Sign in
 *************************************** */
export const signInWithPassword = async ({ email, password }) => {
  try {
    const params = { email, password };

    const res = await axios.post(endpoints.auth.signIn, params);

    const token = res.data.token || res.data.accessToken;

    if (!token) {
      throw new Error('Access token not found in response');
    }

    setSession(token);
    return res.data;
  } catch (error) {
    console.error('Error during sign in:', error);
    throw error;
  }
};

/** **************************************
 * Sign up
 *************************************** */
export const signUp = async ({ email, password, fullName, firstName, lastName, avatarUrl }) => {
  const name = fullName || `${firstName || ''} ${lastName || ''}`.trim() || 'Gamer';
  const params = {
    email,
    password,
    fullName: name,
    avatarUrl,
  };

  try {
    const res = await axios.post(endpoints.auth.signUp, params);

    const token = res.data.token || res.data.accessToken;

    if (!token) {
      throw new Error('Access token not found in response');
    }

    sessionStorage.setItem(STORAGE_KEY, token);
    localStorage.setItem('gamerbase_token', token);
    setSession(token);
    return res.data;
  } catch (error) {
    console.error('Error during sign up:', error);
    throw error;
  }
};

/** **************************************
 * Sign out
 *************************************** */
export const signOut = async () => {
  try {
    try {
      await axios.post('/api/v1/auth/logout');
    } catch {
      // ignore server logout failure on client cleanup
    }
    await setSession(null);
  } catch (error) {
    console.error('Error during sign out:', error);
    throw error;
  }
};
