
export const userVerifyMailContent=(username,link)=>{
   return{ body: {
        name: username,
        intro: 'Welcome to Mailgen! We\'re very excited to have you on board.',
        action: {
            instructions: 'To get started with Mailgen, please click here:',
            button: {
                color: '#22BC66', // Optional action button color
                text: 'Confirm your account',
                link
            }
        },
        outro: 'Need help, or have questions? Just reply to this email, we\'d love to help.'
    }
}
};



export const forgotPasswordMailContent= (username ,link)=> {
    return { 
        body: {
        name: username,
        intro: 'Forgot your password? No stress.',
        action: {
            instructions: 'Click the button below to reset it:',
            button: {
                color: '#22BC66', // Optional action button color
                text: 'Reset Password',
                link
            }
        },
        outro: 'Need help, or have questions? Just reply to this email, we\'d love to help.'
    }
}
};


