import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';

const GoogleIcon = () => (
    <svg className="w-5 h-5" viewBox="0 0 48 48">
        <path fill="#FFC107" d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12s5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24s8.955,20,20,20s20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z"></path>
        <path fill="#FF3D00" d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z"></path>
        <path fill="#4CAF50" d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36c-5.222,0-9.619-3.317-11.283-7.946l-6.522,5.025C9.505,39.556,16.227,44,24,44z"></path>
        <path fill="#1976D2" d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.574l6.19,5.238C41.38,36.425,44,30.638,44,24C44,22.659,43.862,21.35,43.611,20.083z"></path>
    </svg>
);


interface LoginPageProps {
    navigate: (path: string) => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ navigate }) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');
    const [isResetMode, setIsResetMode] = useState(false);
    const { login, sendPasswordResetEmail, signInWithGoogle } = useAuth();

    const handleLoginSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setMessage('');
        try {
            await login(email, password);
            navigate('/');
        } catch (err: any) {
            const error = err as { code?: string };
            console.error(error);
            switch (error.code) {
                case 'auth/user-not-found':
                case 'auth/wrong-password':
                case 'auth/invalid-credential':
                    setError('E-mail ou senha inválidos.');
                    break;
                case 'auth/configuration-not-found':
                    setError('Erro de configuração. O administrador precisa habilitar este método de login.');
                    break;
                default:
                    setError('Ocorreu um erro ao tentar fazer login.');
                    break;
            }
        }
    };

    const handleResetSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setMessage('');
        try {
            await sendPasswordResetEmail(email);
            setMessage('E-mail de redefinição de senha enviado! Verifique sua caixa de entrada.');
            setIsResetMode(false);
        } catch (err: any) {
             const error = err as { code?: string };
            switch (error.code) {
                case 'auth/user-not-found':
                    setError('Não há conta registrada com este e-mail.');
                    break;
                default:
                    setError('Ocorreu um erro ao tentar enviar o e-mail.');
                    break;
            }
        }
    };

    const handleGoogleSignIn = async () => {
        setError('');
        setMessage('');
        try {
            await signInWithGoogle();
            navigate('/');
        } catch (error) {
            console.error(error);
            setError('Ocorreu um erro ao tentar fazer login com o Google.');
        }
    };

    return (
        <div className="container mx-auto px-4 py-16 flex justify-center">
            <div className="w-full max-w-md">
                {isResetMode ? (
                     <form onSubmit={handleResetSubmit} className="bg-white shadow-lg rounded-lg p-8">
                        <h1 className="font-heading text-4xl text-brand-pink-dark uppercase text-center mb-8">Redefinir Senha</h1>
                        {error && <p className="bg-red-100 text-red-700 p-3 rounded mb-4 text-center">{error}</p>}
                         {message && <p className="bg-green-100 text-green-700 p-3 rounded mb-4 text-center">{message}</p>}
                        <div className="mb-4">
                            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="reset-email">
                                E-mail de Cadastro
                            </label>
                            <input
                                className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline focus:border-brand-pink-dark"
                                id="reset-email"
                                type="email"
                                placeholder="seu@email.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>
                        <div className="flex items-center justify-between">
                            <button
                                className="bg-brand-pink-medium hover:bg-brand-pink-dark text-white font-bold py-2 px-4 rounded-full focus:outline-none focus:shadow-outline w-full"
                                type="submit"
                            >
                                Enviar E-mail de Redefinição
                            </button>
                        </div>
                        <p className="text-center text-gray-500 text-sm mt-6">
                            Lembrou a senha?{' '}
                            <button onClick={() => setIsResetMode(false)} className="font-bold text-brand-teal-medium hover:text-brand-pink-dark">
                                Voltar para o Login
                            </button>
                        </p>
                    </form>
                ) : (
                    <div className="bg-white shadow-lg rounded-lg p-8">
                        <h1 className="font-heading text-4xl text-brand-pink-dark uppercase text-center mb-8">Entrar</h1>
                        {error && <p className="bg-red-100 text-red-700 p-3 rounded mb-4 text-center">{error}</p>}
                        {message && <p className="bg-green-100 text-green-700 p-3 rounded mb-4 text-center">{message}</p>}
                        
                        <button 
                            type="button" 
                            onClick={handleGoogleSignIn} 
                            className="w-full flex items-center justify-center gap-3 bg-white border border-gray-300 text-gray-700 font-bold py-2 px-4 rounded-full focus:outline-none focus:shadow-outline hover:bg-gray-50 transition-colors"
                        >
                            <GoogleIcon />
                            <span>Entrar com Google</span>
                        </button>
                        
                        <div className="relative flex py-5 items-center">
                            <div className="flex-grow border-t border-gray-200"></div>
                            <span className="flex-shrink mx-4 text-gray-400 text-xs uppercase">OU</span>
                            <div className="flex-grow border-t border-gray-200"></div>
                        </div>

                        <form onSubmit={handleLoginSubmit}>
                            <div className="mb-4">
                                <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="email">
                                    E-mail
                                </label>
                                <input
                                    className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline focus:border-brand-pink-dark"
                                    id="email"
                                    type="email"
                                    placeholder="seu@email.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                />
                            </div>
                            <div className="mb-6">
                                <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="password">
                                    Senha
                                </label>
                                <input
                                    className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline focus:border-brand-pink-dark"
                                    id="password"
                                    type="password"
                                    placeholder="********"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                />
                                <div className="text-right mt-2">
                                    <button type="button" onClick={() => setIsResetMode(true)} className="text-sm text-brand-teal-medium hover:text-brand-pink-dark font-semibold">
                                        Esqueceu a senha?
                                    </button>
                                </div>
                            </div>
                            <div className="flex items-center justify-between">
                                <button
                                    className="bg-brand-pink-medium hover:bg-brand-pink-dark text-white font-bold py-2 px-4 rounded-full focus:outline-none focus:shadow-outline w-full"
                                    type="submit"
                                >
                                    Entrar
                                </button>
                            </div>
                            <p className="text-center text-gray-500 text-sm mt-6">
                                Não tem uma conta?{' '}
                                <button onClick={() => navigate('/register')} className="font-bold text-brand-teal-medium hover:text-brand-pink-dark">
                                    Cadastre-se
                                </button>
                            </p>
                        </form>
                    </div>
                )}
            </div>
        </div>
    );
};